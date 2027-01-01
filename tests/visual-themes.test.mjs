import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GRADIENT_ARCHIVE_PRESETS,
  VISUAL_STYLES,
  normalizeVisualStyle,
  nextVisualStyle,
  visualStyleLabel,
  gradientForPreset,
  gradientStopsForPreset,
} from '../js/ui/visual-themes.js';

test('Gradient Archive includes all 10 documented palettes with valid hex stops', () => {
  const expected = [
    'blue-crossing', 'hot-silk', 'venom', 'rose-flare', 'riptide',
    'molten-edge', 'fever-silk', 'neon-layers', 'polar-glass', 'blue-dream',
  ];
  for (const id of expected) {
    const p = GRADIENT_ARCHIVE_PRESETS[id];
    assert.ok(p, `missing preset ${id}`);
    assert.equal(p.stops.length, 5);
    for (const hex of p.stops) assert.match(hex, /^#[0-9A-Fa-f]{6}$/);
    assert.match(gradientForPreset(id), /^linear-gradient\(/);
    assert.equal(gradientStopsForPreset(id).length, 5);
    for (const key of ['accent_color', 'background_color', 'panel_color', 'panel_secondary_color', 'text_color', 'muted_color', 'border_color']) {
      assert.match(p[key], /^#[0-9A-Fa-f]{6}$/, `${id}.${key}`);
    }
  }
  assert.equal(gradientForPreset('classic'), null);
});

test('Visual art styles cycle cleanly across Voxel, ASCII, Glitch, and Dots', () => {
  assert.equal(VISUAL_STYLES.length, 4);
  assert.equal(normalizeVisualStyle('unknown'), 'voxel');
  assert.equal(normalizeVisualStyle('ascii'), 'ascii');
  assert.equal(nextVisualStyle('voxel'), 'ascii');
  assert.equal(nextVisualStyle('ascii'), 'glitch');
  assert.equal(nextVisualStyle('glitch'), 'dots');
  assert.equal(nextVisualStyle('dots'), 'voxel');
  assert.equal(visualStyleLabel('glitch'), 'Glitch');
});
