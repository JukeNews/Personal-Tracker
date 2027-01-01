// Gradient Archive reference palettes (from SecondBrain/03-resources/gradients.md)
// and switchable Visual Art Styles shared across Personal Tracker views & audio visualizer.

export const VISUAL_STYLES = [
  { id: 'voxel',  label: 'Voxel',  en: 'Voxel / Pixel Stack', es: 'Vóxel / Píxel con volumen' },
  { id: 'ascii',  label: 'ASCII',  en: 'Luminous ASCII',      es: 'ASCII luminoso' },
  { id: 'glitch', label: 'Glitch', en: 'Glitch Terminal',     es: 'Terminal Glitch' },
  { id: 'dots',   label: 'Dots',   en: 'LED Dot Matrix',      es: 'Matriz de puntos LED' },
];

const VALID_STYLES = new Set(VISUAL_STYLES.map((s) => s.id));

export function normalizeVisualStyle(value) {
  return VALID_STYLES.has(value) ? value : 'voxel';
}

export function nextVisualStyle(current) {
  const idx = VISUAL_STYLES.findIndex((s) => s.id === normalizeVisualStyle(current));
  return VISUAL_STYLES[(idx + 1) % VISUAL_STYLES.length].id;
}

export function visualStyleLabel(id) {
  const found = VISUAL_STYLES.find((s) => s.id === normalizeVisualStyle(id));
  return found ? found.label : 'Voxel';
}

export const GRADIENT_ARCHIVE_PRESETS = {
  'blue-crossing': {
    name: 'Blue Crossing',
    stops: ['#D7ECF4', '#4577D2', '#1A42AC', '#133495', '#0A0B0F'],
    gradient: 'linear-gradient(160deg, #D7ECF4 0%, #4577D2 25%, #1A42AC 50%, #133495 75%, #0A0B0F 100%)',
    accent_color: '#64A2FF',
    background_color: '#0A0B0F',
    panel_color: '#10182E',
    panel_secondary_color: '#172547',
    text_color: '#EAF6FB',
    muted_color: '#9CBAD9',
    border_color: '#254285',
  },
  'hot-silk': {
    name: 'Hot Silk',
    stops: ['#F6AF56', '#D8473F', '#A61446', '#7C0639', '#120023'],
    gradient: 'linear-gradient(160deg, #F6AF56 0%, #D8473F 25%, #A61446 50%, #7C0639 75%, #120023 100%)',
    accent_color: '#F6AF56',
    background_color: '#120023',
    panel_color: '#24072E',
    panel_secondary_color: '#3B0E36',
    text_color: '#FFF3E6',
    muted_color: '#D9A9B0',
    border_color: '#7C0639',
  },
  venom: {
    name: 'Venom',
    stops: ['#E7F8DD', '#5BEE79', '#1BAB56', '#0D6236', '#010806'],
    gradient: 'linear-gradient(160deg, #E7F8DD 0%, #5BEE79 25%, #1BAB56 50%, #0D6236 75%, #010806 100%)',
    accent_color: '#5BEE79',
    background_color: '#010806',
    panel_color: '#071C13',
    panel_secondary_color: '#0D2E1E',
    text_color: '#E7F8DD',
    muted_color: '#96CCA4',
    border_color: '#145C34',
  },
  'rose-flare': {
    name: 'Rose Flare',
    stops: ['#F7F2F2', '#F6A2C2', '#CD6FC7', '#7846D2', '#382DA8'],
    gradient: 'linear-gradient(160deg, #F7F2F2 0%, #F6A2C2 25%, #CD6FC7 50%, #7846D2 75%, #382DA8 100%)',
    accent_color: '#7846D2',
    background_color: '#F7F2F2',
    panel_color: '#FFFFFF',
    panel_secondary_color: '#F1E2EE',
    text_color: '#21184A',
    muted_color: '#5E4E86',
    border_color: '#C7A9CE',
  },
  riptide: {
    name: 'Riptide',
    stops: ['#D8F5F3', '#3EA3E1', '#2475C4', '#1A5CAC', '#080D14'],
    gradient: 'linear-gradient(160deg, #D8F5F3 0%, #3EA3E1 25%, #2475C4 50%, #1A5CAC 75%, #080D14 100%)',
    accent_color: '#3EA3E1',
    background_color: '#080D14',
    panel_color: '#0E1C2D',
    panel_secondary_color: '#152C47',
    text_color: '#E8FAFA',
    muted_color: '#99C4D9',
    border_color: '#1F5285',
  },
  'molten-edge': {
    name: 'Molten Edge',
    stops: ['#EBAE39', '#C32C53', '#9D2A69', '#2E1E91', '#05020D'],
    gradient: 'linear-gradient(160deg, #EBAE39 0%, #C32C53 25%, #9D2A69 50%, #2E1E91 75%, #05020D 100%)',
    accent_color: '#EBAE39',
    background_color: '#05020D',
    panel_color: '#140929',
    panel_secondary_color: '#251247',
    text_color: '#FFF2DE',
    muted_color: '#CFA8C9',
    border_color: '#5B2573',
  },
  'fever-silk': {
    name: 'Fever Silk',
    stops: ['#F9B4C2', '#E2618B', '#BB6461', '#AC2161', '#6A2E27'],
    gradient: 'linear-gradient(160deg, #F9B4C2 0%, #E2618B 25%, #BB6461 50%, #AC2161 75%, #6A2E27 100%)',
    accent_color: '#F9B4C2',
    background_color: '#241012',
    panel_color: '#36181C',
    panel_secondary_color: '#4B2028',
    text_color: '#FFF0F3',
    muted_color: '#DFB0BA',
    border_color: '#8C354C',
  },
  'neon-layers': {
    name: 'Neon Layers',
    stops: ['#EB863D', '#B42986', '#7E29B6', '#4B1AD3', '#140357'],
    gradient: 'linear-gradient(160deg, #EB863D 0%, #B42986 25%, #7E29B6 50%, #4B1AD3 75%, #140357 100%)',
    accent_color: '#EB863D',
    background_color: '#0D0336',
    panel_color: '#1B0859',
    panel_secondary_color: '#2B1178',
    text_color: '#FFF0E8',
    muted_color: '#C8B0E8',
    border_color: '#5D24A8',
  },
  'polar-glass': {
    name: 'Polar Glass',
    stops: ['#A8F69B', '#82B367', '#A33EA2', '#0B6047', '#172F4C'],
    gradient: 'linear-gradient(160deg, #A8F69B 0%, #82B367 25%, #A33EA2 50%, #0B6047 75%, #172F4C 100%)',
    accent_color: '#A8F69B',
    background_color: '#0C1A29',
    panel_color: '#122938',
    panel_secondary_color: '#173A4A',
    text_color: '#EFFCEB',
    muted_color: '#A6C9BE',
    border_color: '#1D6154',
  },
  'blue-dream': {
    name: 'Blue Dream',
    stops: ['#B8DDFB', '#678FF2', '#1A57DF', '#8C5B8F', '#0F1F4B'],
    gradient: 'linear-gradient(160deg, #B8DDFB 0%, #678FF2 25%, #1A57DF 50%, #8C5B8F 75%, #0F1F4B 100%)',
    accent_color: '#B8DDFB',
    background_color: '#0B1533',
    panel_color: '#13224F',
    panel_secondary_color: '#1E326E',
    text_color: '#F0F7FF',
    muted_color: '#B3C7EB',
    border_color: '#3B569E',
  },
};

export function gradientForPreset(presetId) {
  return GRADIENT_ARCHIVE_PRESETS[presetId]?.gradient || null;
}

export function gradientStopsForPreset(presetId) {
  return GRADIENT_ARCHIVE_PRESETS[presetId]?.stops || null;
}
