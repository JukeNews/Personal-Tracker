// Multi-style audio-reactive visualizer for Personal Tracker's Audio Player.
// Supports 4 art styles matching SHUNT: Voxel Stack, Luminous ASCII, Glitch Terminal, LED Dot Matrix.
// Uses Web Audio AnalyserNode when CORS allows, with smooth harmonic fallback for opaque radio streams.
import { normalizeVisualStyle } from './visual-themes.js';

const ASCII_RAMP = ' .:-=+*#%@';

export function createAudioVisualizer(audioElement) {
  const canvas = document.createElement('canvas');
  canvas.className = 'audio-reactive-stage';
  canvas.width = 280;
  canvas.height = 54;
  canvas.setAttribute('aria-hidden', 'true');

  let ctx2d = null;
  let audioCtx = null;
  let analyser = null;
  let freqData = null;
  let timeData = null;
  let wiredAudio = false;
  let rafId = 0;
  let smooth = new Float32Array(16);
  let prevBass = 0;
  let onset = 0;
  let phase = 0;

  function ensureAnalyser() {
    if (wiredAudio || !audioElement) return;
    const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      // Only attach MediaElementSource for same-origin/blob URLs so cross-origin radio never silences
      const src = audioElement.currentSrc || audioElement.src || '';
      const sameOriginOrBlob = !src || src.startsWith('blob:') || src.startsWith('data:') ||
        (globalThis.location && src.startsWith(globalThis.location.origin));
      if (!sameOriginOrBlob) return;
      audioCtx = new AudioCtx();
      const source = audioCtx.createMediaElementSource(audioElement);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.72;
      source.connect(analyser);
      analyser.connect(audioCtx.destination);
      freqData = new Uint8Array(analyser.frequencyBinCount);
      timeData = new Uint8Array(analyser.frequencyBinCount);
      wiredAudio = true;
    } catch {
      analyser = null;
    }
  }

  function themePalette() {
    const cs = getComputedStyle(document.documentElement);
    return {
      bg: cs.getPropertyValue('--bg').trim() || '#17130f',
      panel: cs.getPropertyValue('--panel').trim() || '#231c15',
      accent: cs.getPropertyValue('--accent').trim() || '#43b9ad',
      ink: cs.getPropertyValue('--ink').trim() || '#eadfc4',
      dim: cs.getPropertyValue('--ink-dim').trim() || '#a39475',
      danger: cs.getPropertyValue('--danger').trim() || '#d9604c',
    };
  }

  function sampleBands(playing) {
    let hasSignal = false;
    if (playing && analyser && freqData) {
      if (audioCtx?.state === 'suspended') audioCtx.resume().catch(() => {});
      analyser.getByteFrequencyData(freqData);
      analyser.getByteTimeDomainData(timeData);
      let sum = 0;
      for (let i = 0; i < 48; i++) sum += freqData[i];
      if (sum > 24) {
        hasSignal = true;
        for (let b = 0; b < 16; b++) {
          const start = Math.floor(Math.pow(b / 16, 1.45) * 72);
          const end = Math.max(start + 1, Math.floor(Math.pow((b + 1) / 16, 1.45) * 72));
          let acc = 0;
          for (let k = start; k < end && k < freqData.length; k++) acc += freqData[k];
          const v = Math.min(1, Math.pow((acc / Math.max(1, end - start)) / 225, 0.85));
          smooth[b] += (v > smooth[b] ? 0.55 : 0.18) * (v - smooth[b]);
        }
      }
    }
    if (!hasSignal) {
      for (let b = 0; b < 16; b++) {
        const target = playing
          ? Math.max(0.08, Math.min(0.95, 0.28 + 0.32 * Math.sin(phase * (1.8 + b * 0.27) + b * 0.7) + 0.24 * Math.cos(phase * 3.1 - b * 0.45)))
          : 0.04;
        smooth[b] += (playing ? 0.22 : 0.12) * (target - smooth[b]);
      }
    }
    const bass = (smooth[0] + smooth[1] + smooth[2]) / 3;
    const flux = Math.max(0, bass - prevBass);
    prevBass = prevBass * 0.82 + bass * 0.18;
    onset = Math.max(Math.min(1, flux * 5.2), onset * 0.84);
    return { bass, onset };
  }

  function draw() {
    rafId = 0;
    const playing = Boolean(audioElement && !audioElement.paused && !audioElement.ended);
    const reduced = document.documentElement.classList.contains('reduce-animations') ||
      (globalThis.matchMedia && globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches);

    if (!ctx2d) {
      try { ctx2d = canvas.getContext('2d'); } catch { return; }
      if (!ctx2d) return;
    }

    const w = canvas.width, h = canvas.height;
    const style = normalizeVisualStyle(document.documentElement.dataset.visualStyle);
    const pal = themePalette();
    phase += 0.055;
    const { bass, onset: kick } = sampleBands(playing);

    ctx2d.clearRect(0, 0, w, h);
    ctx2d.fillStyle = pal.bg;
    ctx2d.fillRect(0, 0, w, h);

    if (style === 'ascii') {
      // Devault-inspired luminous glowing ASCII spectrum columns
      ctx2d.font = 'bold 10px ui-monospace, Consolas, monospace';
      ctx2d.textAlign = 'center';
      ctx2d.textBaseline = 'middle';
      const cols = 16;
      const cellW = w / cols;
      const rows = 5;
      for (let c = 0; c < cols; c++) {
        const energy = smooth[c];
        const litRows = Math.max(1, Math.round(energy * rows));
        for (let r = 0; r < rows; r++) {
          const y = h - 7 - r * 10;
          const x = c * cellW + cellW * 0.5;
          if (r < litRows) {
            const rampIdx = Math.min(ASCII_RAMP.length - 1, Math.max(1, Math.round((energy * 0.65 + (r / rows) * 0.35) * (ASCII_RAMP.length - 1))));
            const isTop = r === litRows - 1;
            ctx2d.shadowColor = isTop ? pal.ink : pal.accent;
            ctx2d.shadowBlur = isTop ? 8 : 4;
            ctx2d.fillStyle = isTop ? pal.ink : pal.accent;
            ctx2d.fillText(ASCII_RAMP[rampIdx], x, y);
          } else {
            ctx2d.shadowBlur = 0;
            ctx2d.fillStyle = pal.dim;
            ctx2d.globalAlpha = 0.22;
            ctx2d.fillText('·', x, y);
            ctx2d.globalAlpha = 1;
          }
        }
      }
      ctx2d.shadowBlur = 0;
    } else if (style === 'glitch') {
      // Glitch Terminal: chromatic RGB split waveform + CRT scanlines + kick slices
      const shift = Math.round(1 + kick * 6);
      const drawWave = (dx, color, alpha) => {
        ctx2d.save();
        ctx2d.globalAlpha = alpha;
        ctx2d.strokeStyle = color;
        ctx2d.lineWidth = 1.6;
        ctx2d.beginPath();
        for (let i = 0; i < w; i += 4) {
          const b = Math.min(15, Math.floor((i / w) * 16));
          const amp = smooth[b] * (h * 0.38) + kick * 6;
          const y = h * 0.5 + Math.sin(i * 0.08 + phase * 2.2) * amp;
          if (i === 0) ctx2d.moveTo(i + dx, y);
          else ctx2d.lineTo(i + dx, y);
        }
        ctx2d.stroke();
        ctx2d.restore();
      };
      drawWave(-shift, pal.danger, 0.72);
      drawWave(shift, pal.ink, 0.65);
      drawWave(0, pal.accent, 0.98);
      // Beat-triggered horizontal glitch bars
      if (kick > 0.32) {
        ctx2d.fillStyle = pal.accent;
        ctx2d.globalAlpha = 0.28;
        const gy = Math.floor(((phase * 37) % (h - 6)));
        ctx2d.fillRect(0, gy, w, 2);
        ctx2d.globalAlpha = 1;
      }
      // Subtle CRT scanlines
      ctx2d.fillStyle = 'rgba(0,0,0,0.28)';
      for (let y = 0; y < h; y += 3) ctx2d.fillRect(0, y, w, 1);
    } else if (style === 'dots') {
      // LED Dot Matrix (cli-kit / halftone inspired glowing round LEDs)
      const cols = 16, rows = 5;
      const stepX = w / cols, stepY = h / (rows + 0.6);
      for (let c = 0; c < cols; c++) {
        const lit = Math.max(1, Math.round(smooth[c] * rows));
        for (let r = 0; r < rows; r++) {
          const cx = c * stepX + stepX * 0.5;
          const cy = h - 7 - r * stepY;
          const on = r < lit;
          const rad = on ? (2.1 + smooth[c] * 1.4 + (r === lit - 1 ? kick * 0.8 : 0)) : 1.3;
          ctx2d.beginPath();
          ctx2d.arc(cx, cy, rad, 0, Math.PI * 2);
          if (on) {
            ctx2d.fillStyle = r === lit - 1 ? pal.ink : pal.accent;
            ctx2d.shadowColor = pal.accent;
            ctx2d.shadowBlur = 5;
          } else {
            ctx2d.fillStyle = pal.dim;
            ctx2d.globalAlpha = 0.18;
            ctx2d.shadowBlur = 0;
          }
          ctx2d.fill();
          ctx2d.globalAlpha = 1;
        }
      }
      ctx2d.shadowBlur = 0;
    } else {
      // Voxel / Pixel Stack: crisp extruded stepped blocks with bright top cap
      const cols = 16;
      const gap = 3;
      const barW = Math.floor((w - (cols + 1) * gap) / cols);
      for (let c = 0; c < cols; c++) {
        const bh = Math.max(4, Math.round(smooth[c] * (h - 10)));
        const x = gap + c * (barW + gap);
        const y = h - bh - 3;
        // Extruded depth shadow
        ctx2d.fillStyle = 'rgba(0,0,0,0.38)';
        ctx2d.fillRect(x + 2, y + 2, barW, bh);
        // Main voxel body
        ctx2d.fillStyle = pal.accent;
        ctx2d.fillRect(x, y, barW, bh);
        // Specular top voxel cap
        ctx2d.fillStyle = pal.ink;
        ctx2d.fillRect(x, y, barW, 3);
      }
    }

    if (playing && !reduced && !document.hidden) {
      rafId = requestAnimationFrame(draw);
    }
  }

  function kickStart() {
    ensureAnalyser();
    if (!rafId) rafId = requestAnimationFrame(draw);
  }

  if (audioElement) {
    audioElement.addEventListener('play', kickStart);
    audioElement.addEventListener('pause', () => { if (!rafId) draw(); });
  }
  window.addEventListener('tracker-theme-refresh', () => { if (!rafId) draw(); });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && audioElement && !audioElement.paused) kickStart();
  });
  draw();

  return { el: canvas, refresh: draw };
}
