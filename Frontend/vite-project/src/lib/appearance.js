export const DEFAULT_APPEARANCE = {
  background_preset: 'clean',
  accent_color: 'teal',
  theme_mode: 'light',
  has_background_image: false,
  background_image_url: null,
  has_app_logo: false,
  app_logo_version: 0,
  app_logo_url: null,
  app_logo_urls: null,
}

export const DEFAULT_PERSONAL_BG = {
  enabled: false,
  preset: 'aurora-teal',
  animation: 'aurora',
  speed: 'slow',
  dim: 22,
  blur: 0,
  useLocalPhoto: false,
}

export const DEFAULT_MUSIC_PREFS = {
  trackId: 'off',
  volume: 0.4,
  muted: false,
  loop: true,
  customTrackName: '',
}

export const BACKGROUND_CATEGORIES = [
  { id: 'all', labelKm: 'ទាំងអស់', labelEn: 'All' },
  { id: 'calm', labelKm: 'ស្ងប់', labelEn: 'Calm' },
  { id: 'aurora', labelKm: 'ពន្លឺ', labelEn: 'Aurora' },
  { id: 'nature', labelKm: 'ធម្មជាតិ', labelEn: 'Nature' },
  { id: 'warm', labelKm: 'កក់ក្តៅ', labelEn: 'Warm' },
  { id: 'deep', labelKm: 'ងងឹតជ្រៅ', labelEn: 'Deep' },
]

export const BACKGROUND_PRESETS = [
  // Original 8 presets (kept with exact IDs for backend compatibility)
  {
    id: 'clean',
    category: 'calm',
    labelKm: 'ស្អាត',
    labelEn: 'Clean',
    swatch: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
    lightBg: 'linear-gradient(180deg, #f4f7fa 0%, #eef2f7 100%)',
    darkBg: 'linear-gradient(180deg, #0b1120 0%, #0f172a 100%)',
    accentOrbs: ['#38bdf8', '#14b8a6', '#818cf8'],
  },
  {
    id: 'ocean',
    category: 'nature',
    labelKm: 'សមុទ្រ',
    labelEn: 'Ocean',
    swatch: 'linear-gradient(135deg, #ccfbf1 0%, #bae6fd 50%, #dbeafe 100%)',
    lightBg:
      'radial-gradient(circle at 12% 10%, rgba(20, 184, 166, 0.25), transparent 46%), radial-gradient(circle at 88% 18%, rgba(56, 189, 248, 0.28), transparent 48%), linear-gradient(180deg, #ecfeff 0%, #e0f2fe 100%)',
    darkBg:
      'radial-gradient(circle at 12% 10%, rgba(20, 184, 166, 0.28), transparent 46%), radial-gradient(circle at 88% 18%, rgba(14, 165, 233, 0.26), transparent 48%), linear-gradient(180deg, #062129 0%, #081826 100%)',
    accentOrbs: ['#2dd4bf', '#38bdf8', '#0284c7'],
  },
  {
    id: 'sky',
    category: 'calm',
    labelKm: 'មេឃ',
    labelEn: 'Sky',
    swatch: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 55%, #e0e7ff 100%)',
    lightBg:
      'radial-gradient(circle at 18% 8%, rgba(59, 130, 246, 0.24), transparent 48%), radial-gradient(circle at 82% 85%, rgba(99, 102, 241, 0.18), transparent 46%), linear-gradient(180deg, #eff6ff 0%, #eef2ff 100%)',
    darkBg:
      'radial-gradient(circle at 18% 8%, rgba(59, 130, 246, 0.28), transparent 48%), radial-gradient(circle at 82% 85%, rgba(99, 102, 241, 0.2), transparent 46%), linear-gradient(180deg, #0b1630 0%, #10172f 100%)',
    accentOrbs: ['#60a5fa', '#818cf8', '#38bdf8'],
  },
  {
    id: 'meadow',
    category: 'nature',
    labelKm: 'បៃតង',
    labelEn: 'Meadow',
    swatch: 'linear-gradient(135deg, #d1fae5 0%, #bbf7d0 55%, #ecfccb 100%)',
    lightBg:
      'radial-gradient(circle at 15% 15%, rgba(16, 185, 129, 0.24), transparent 46%), radial-gradient(circle at 86% 20%, rgba(132, 204, 22, 0.2), transparent 44%), linear-gradient(180deg, #ecfdf5 0%, #f0fdf4 100%)',
    darkBg:
      'radial-gradient(circle at 15% 15%, rgba(16, 185, 129, 0.24), transparent 46%), radial-gradient(circle at 86% 20%, rgba(34, 197, 94, 0.18), transparent 44%), linear-gradient(180deg, #071e18 0%, #0b1f16 100%)',
    accentOrbs: ['#34d399', '#a3e635', '#10b981'],
  },
  {
    id: 'sunset',
    category: 'warm',
    labelKm: 'ថ្ងៃលិច',
    labelEn: 'Sunset',
    swatch: 'linear-gradient(135deg, #ffedd5 0%, #fed7aa 52%, #fecdd3 100%)',
    lightBg:
      'radial-gradient(circle at 12% 14%, rgba(251, 146, 60, 0.28), transparent 46%), radial-gradient(circle at 88% 12%, rgba(244, 63, 94, 0.2), transparent 46%), linear-gradient(180deg, #fff7ed 0%, #fff1f2 100%)',
    darkBg:
      'radial-gradient(circle at 12% 14%, rgba(249, 115, 22, 0.25), transparent 46%), radial-gradient(circle at 88% 12%, rgba(225, 29, 72, 0.22), transparent 46%), linear-gradient(180deg, #23110d 0%, #1e0f17 100%)',
    accentOrbs: ['#fb923c', '#fb7185', '#f59e0b'],
  },
  {
    id: 'lavender',
    category: 'calm',
    labelKm: 'ផ្កា',
    labelEn: 'Lavender',
    swatch: 'linear-gradient(135deg, #ede9fe 0%, #ddd6fe 55%, #fae8ff 100%)',
    lightBg:
      'radial-gradient(circle at 15% 12%, rgba(139, 92, 246, 0.24), transparent 46%), radial-gradient(circle at 86% 80%, rgba(217, 70, 239, 0.18), transparent 46%), linear-gradient(180deg, #f5f3ff 0%, #fdf4ff 100%)',
    darkBg:
      'radial-gradient(circle at 15% 12%, rgba(139, 92, 246, 0.26), transparent 46%), radial-gradient(circle at 86% 80%, rgba(192, 38, 211, 0.18), transparent 46%), linear-gradient(180deg, #161029 0%, #1c1026 100%)',
    accentOrbs: ['#a78bfa', '#e879f9', '#818cf8'],
  },
  {
    id: 'sand',
    category: 'warm',
    labelKm: 'ខ្សាច់',
    labelEn: 'Sand',
    swatch: 'linear-gradient(135deg, #fef3c7 0%, #f5f5f4 55%, #fde68a 100%)',
    lightBg:
      'radial-gradient(circle at 20% 10%, rgba(245, 158, 11, 0.18), transparent 48%), radial-gradient(circle at 85% 90%, rgba(168, 162, 158, 0.22), transparent 46%), linear-gradient(180deg, #fafaf9 0%, #fef9ee 100%)',
    darkBg:
      'radial-gradient(circle at 20% 10%, rgba(217, 119, 6, 0.18), transparent 48%), radial-gradient(circle at 85% 90%, rgba(120, 113, 108, 0.2), transparent 46%), linear-gradient(180deg, #181512 0%, #1c1917 100%)',
    accentOrbs: ['#fbbf24', '#d6d3d1', '#f59e0b'],
  },
  {
    id: 'slate',
    category: 'deep',
    labelKm: 'ថ្ម',
    labelEn: 'Slate',
    swatch: 'linear-gradient(135deg, #cbd5e1 0%, #94a3b8 55%, #64748b 100%)',
    lightBg:
      'radial-gradient(circle at 16% 12%, rgba(100, 116, 139, 0.24), transparent 48%), radial-gradient(circle at 85% 84%, rgba(71, 85, 105, 0.18), transparent 46%), linear-gradient(180deg, #eef2f6 0%, #e2e8f0 100%)',
    darkBg:
      'radial-gradient(circle at 16% 12%, rgba(100, 116, 139, 0.28), transparent 48%), radial-gradient(circle at 85% 84%, rgba(51, 65, 85, 0.3), transparent 46%), linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
    accentOrbs: ['#94a3b8', '#64748b', '#38bdf8'],
  },

  // 12 New Curated Studio Presets (client-side only)
  {
    id: 'aurora-teal',
    category: 'aurora',
    labelKm: 'ពន្លឺបៃតងទឹក',
    labelEn: 'Aurora Teal',
    swatch: 'linear-gradient(135deg, #5eead4 0%, #38bdf8 52%, #a78bfa 100%)',
    lightBg:
      'radial-gradient(circle at 14% 18%, rgba(45, 212, 191, 0.3), transparent 45%), radial-gradient(circle at 84% 14%, rgba(56, 189, 248, 0.28), transparent 46%), radial-gradient(circle at 52% 88%, rgba(167, 139, 250, 0.2), transparent 50%), linear-gradient(180deg, #f0fdfa 0%, #eff6ff 100%)',
    darkBg:
      'radial-gradient(circle at 14% 18%, rgba(45, 212, 191, 0.28), transparent 45%), radial-gradient(circle at 84% 14%, rgba(56, 189, 248, 0.25), transparent 46%), radial-gradient(circle at 52% 88%, rgba(129, 140, 248, 0.22), transparent 50%), linear-gradient(180deg, #041b1e 0%, #091326 100%)',
    accentOrbs: ['#2dd4bf', '#38bdf8', '#a78bfa'],
  },
  {
    id: 'northern-lights',
    category: 'aurora',
    labelKm: 'ពន្លឺជើង',
    labelEn: 'Northern Lights',
    swatch: 'linear-gradient(135deg, #34d399 0%, #22d3ee 48%, #6366f1 100%)',
    lightBg:
      'radial-gradient(circle at 10% 10%, rgba(16, 185, 129, 0.25), transparent 48%), radial-gradient(circle at 88% 20%, rgba(6, 182, 212, 0.24), transparent 45%), radial-gradient(circle at 50% 90%, rgba(99, 102, 241, 0.2), transparent 50%), linear-gradient(135deg, #ecfdf5 0%, #ecfeff 50%, #eef2ff 100%)',
    darkBg:
      'radial-gradient(circle at 10% 12%, rgba(16, 185, 129, 0.3), transparent 48%), radial-gradient(circle at 86% 24%, rgba(6, 182, 212, 0.26), transparent 46%), radial-gradient(circle at 50% 90%, rgba(99, 102, 241, 0.28), transparent 50%), linear-gradient(180deg, #04161a 0%, #071226 100%)',
    accentOrbs: ['#34d399', '#22d3ee', '#818cf8'],
  },
  {
    id: 'prism-rose',
    category: 'aurora',
    labelKm: 'ផ្កាឈូកភ្លឺ',
    labelEn: 'Prism Rose',
    swatch: 'linear-gradient(135deg, #f9a8d4 0%, #c4b5fd 52%, #7dd3fc 100%)',
    lightBg:
      'radial-gradient(circle at 18% 12%, rgba(244, 114, 182, 0.26), transparent 46%), radial-gradient(circle at 86% 18%, rgba(125, 211, 252, 0.25), transparent 48%), radial-gradient(circle at 50% 85%, rgba(196, 181, 253, 0.24), transparent 50%), linear-gradient(180deg, #fdf2f8 0%, #f5f3ff 100%)',
    darkBg:
      'radial-gradient(circle at 18% 12%, rgba(244, 114, 182, 0.24), transparent 46%), radial-gradient(circle at 86% 18%, rgba(56, 189, 248, 0.22), transparent 48%), radial-gradient(circle at 50% 85%, rgba(167, 139, 250, 0.24), transparent 50%), linear-gradient(180deg, #1b0f22 0%, #0d1528 100%)',
    accentOrbs: ['#f472b6', '#c084fc', '#38bdf8'],
  },
  {
    id: 'sakura',
    category: 'warm',
    labelKm: 'ផ្កាសាគូរ៉ា',
    labelEn: 'Sakura',
    swatch: 'linear-gradient(135deg, #ffe4e6 0%, #fbcfe8 55%, #f5d0fe 100%)',
    lightBg:
      'radial-gradient(circle at 20% 18%, rgba(251, 113, 133, 0.22), transparent 46%), radial-gradient(circle at 84% 76%, rgba(244, 114, 182, 0.2), transparent 48%), linear-gradient(180deg, #fff1f2 0%, #fdf2f8 100%)',
    darkBg:
      'radial-gradient(circle at 20% 18%, rgba(244, 63, 94, 0.22), transparent 46%), radial-gradient(circle at 84% 76%, rgba(236, 72, 153, 0.2), transparent 48%), linear-gradient(180deg, #210e16 0%, #1d1020 100%)',
    accentOrbs: ['#fda4af', '#f472b6', '#f0abfc'],
  },
  {
    id: 'golden-hour',
    category: 'warm',
    labelKm: 'ពន្លឺមាស',
    labelEn: 'Golden Hour',
    swatch: 'linear-gradient(135deg, #fde68a 0%, #fdba74 52%, #fca5a5 100%)',
    lightBg:
      'radial-gradient(circle at 14% 12%, rgba(251, 191, 36, 0.28), transparent 48%), radial-gradient(circle at 88% 24%, rgba(249, 115, 22, 0.22), transparent 46%), linear-gradient(180deg, #fffbeb 0%, #fff7ed 100%)',
    darkBg:
      'radial-gradient(circle at 14% 12%, rgba(245, 158, 11, 0.24), transparent 48%), radial-gradient(circle at 88% 24%, rgba(234, 88, 12, 0.22), transparent 46%), linear-gradient(180deg, #221608 0%, #1f110c 100%)',
    accentOrbs: ['#fbbf24', '#fb923c', '#f87171'],
  },
  {
    id: 'peach-mist',
    category: 'warm',
    labelKm: 'ផ្លែប៉ែស',
    labelEn: 'Peach Mist',
    swatch: 'linear-gradient(135deg, #ffedd5 0%, #fecaca 50%, #fde68a 100%)',
    lightBg:
      'radial-gradient(circle at 22% 16%, rgba(253, 186, 116, 0.3), transparent 48%), radial-gradient(circle at 82% 80%, rgba(252, 165, 165, 0.26), transparent 46%), linear-gradient(180deg, #fff7ed 0%, #fef2f2 100%)',
    darkBg:
      'radial-gradient(circle at 22% 16%, rgba(251, 146, 60, 0.2), transparent 48%), radial-gradient(circle at 82% 80%, rgba(248, 113, 113, 0.18), transparent 46%), linear-gradient(180deg, #1f120d 0%, #1e0f11 100%)',
    accentOrbs: ['#fdba74', '#fca5a5', '#fcd34d'],
  },
  {
    id: 'emerald-forest',
    category: 'nature',
    labelKm: 'ព្រៃបៃតង',
    labelEn: 'Emerald Forest',
    swatch: 'linear-gradient(135deg, #6ee7b7 0%, #10b981 48%, #0f766e 100%)',
    lightBg:
      'radial-gradient(circle at 12% 16%, rgba(16, 185, 129, 0.24), transparent 46%), radial-gradient(circle at 88% 78%, rgba(15, 118, 110, 0.22), transparent 48%), linear-gradient(180deg, #ecfdf5 0%, #e6fffa 100%)',
    darkBg:
      'radial-gradient(circle at 12% 16%, rgba(16, 185, 129, 0.26), transparent 46%), radial-gradient(circle at 88% 78%, rgba(15, 118, 110, 0.28), transparent 48%), linear-gradient(180deg, #041b14 0%, #05201c 100%)',
    accentOrbs: ['#10b981', '#14b8a6', '#34d399'],
  },
  {
    id: 'lagoon',
    category: 'nature',
    labelKm: 'បឹងខៀវ',
    labelEn: 'Lagoon',
    swatch: 'linear-gradient(135deg, #a5f3fc 0%, #38bdf8 50%, #2dd4bf 100%)',
    lightBg:
      'radial-gradient(circle at 18% 12%, rgba(34, 211, 238, 0.26), transparent 46%), radial-gradient(circle at 84% 72%, rgba(45, 212, 191, 0.24), transparent 48%), linear-gradient(180deg, #ecfeff 0%, #f0fdfa 100%)',
    darkBg:
      'radial-gradient(circle at 18% 12%, rgba(6, 182, 212, 0.26), transparent 46%), radial-gradient(circle at 84% 72%, rgba(20, 184, 166, 0.24), transparent 48%), linear-gradient(180deg, #051c24 0%, #052124 100%)',
    accentOrbs: ['#22d3ee', '#2dd4bf', '#0ea5e9'],
  },
  {
    id: 'mint-paper',
    category: 'calm',
    labelKm: 'ជីអង្កាម',
    labelEn: 'Mint Paper',
    swatch: 'linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 55%, #e2e8f0 100%)',
    lightBg:
      'radial-gradient(circle at 15% 8%, rgba(45, 212, 191, 0.16), transparent 45%), radial-gradient(circle at 85% 92%, rgba(148, 163, 184, 0.18), transparent 46%), linear-gradient(180deg, #f7fcfb 0%, #f1f5f9 100%)',
    darkBg:
      'radial-gradient(circle at 15% 8%, rgba(45, 212, 191, 0.15), transparent 45%), radial-gradient(circle at 85% 92%, rgba(100, 116, 139, 0.2), transparent 46%), linear-gradient(180deg, #0b1619 0%, #0f172a 100%)',
    accentOrbs: ['#5eead4', '#94a3b8', '#2dd4bf'],
  },
  {
    id: 'midnight-indigo',
    category: 'deep',
    labelKm: 'រាត្រីខៀវ',
    labelEn: 'Midnight',
    swatch: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 52%, #0f172a 100%)',
    lightBg:
      'radial-gradient(circle at 20% 12%, rgba(99, 102, 241, 0.24), transparent 48%), radial-gradient(circle at 84% 78%, rgba(56, 189, 248, 0.18), transparent 46%), linear-gradient(180deg, #e0e7ff 0%, #eef2ff 100%)',
    darkBg:
      'radial-gradient(circle at 20% 12%, rgba(99, 102, 241, 0.34), transparent 48%), radial-gradient(circle at 84% 78%, rgba(56, 189, 248, 0.2), transparent 46%), linear-gradient(180deg, #090b24 0%, #060919 100%)',
    accentOrbs: ['#6366f1', '#818cf8', '#38bdf8'],
  },
  {
    id: 'obsidian-gold',
    category: 'deep',
    labelKm: 'ខ្មៅមាស',
    labelEn: 'Obsidian Gold',
    swatch: 'linear-gradient(135deg, #1c1917 0%, #44403c 55%, #b45309 100%)',
    lightBg:
      'radial-gradient(circle at 18% 12%, rgba(217, 119, 6, 0.18), transparent 46%), radial-gradient(circle at 86% 80%, rgba(120, 113, 108, 0.2), transparent 48%), linear-gradient(180deg, #f5f5f4 0%, #fef3c7 100%)',
    darkBg:
      'radial-gradient(circle at 18% 12%, rgba(245, 158, 11, 0.24), transparent 46%), radial-gradient(circle at 86% 80%, rgba(168, 162, 158, 0.14), transparent 48%), linear-gradient(180deg, #0c0a09 0%, #1c1917 100%)',
    accentOrbs: ['#f59e0b', '#fbbf24', '#a8a29e'],
  },
  {
    id: 'cosmos',
    category: 'deep',
    labelKm: 'ចក្រវាឡ',
    labelEn: 'Cosmos',
    swatch: 'linear-gradient(135deg, #0f172a 0%, #4c1d95 52%, #0e7490 100%)',
    lightBg:
      'radial-gradient(circle at 16% 18%, rgba(124, 58, 237, 0.22), transparent 46%), radial-gradient(circle at 84% 72%, rgba(6, 182, 212, 0.22), transparent 48%), linear-gradient(180deg, #f5f3ff 0%, #ecfeff 100%)',
    darkBg:
      'radial-gradient(circle at 16% 18%, rgba(124, 58, 237, 0.34), transparent 46%), radial-gradient(circle at 84% 72%, rgba(6, 182, 212, 0.28), transparent 48%), linear-gradient(180deg, #09061a 0%, #041320 100%)',
    accentOrbs: ['#8b5cf6', '#06b6d4', '#f472b6'],
  },
]

export const ANIMATION_STYLES = [
  { id: 'none', labelKm: 'ស្ងៀម', labelEn: 'Static' },
  { id: 'aurora', labelKm: 'ពន្លឺរលក', labelEn: 'Aurora Flow' },
  { id: 'orbs', labelKm: 'ពពុះពន្លឺ', labelEn: 'Floating Orbs' },
  { id: 'particles', labelKm: 'ភាគល្អិត', labelEn: 'Soft Dust' },
  { id: 'waves', labelKm: 'រលក', labelEn: 'Gentle Waves' },
  { id: 'stars', labelKm: 'ផ្កាយ', labelEn: 'Starfield' },
  { id: 'bokeh', labelKm: 'ប៊ូកេ', labelEn: 'Soft Bokeh' },
  { id: 'grid', labelKm: 'ក្រឡាចត្រង្គ', labelEn: 'Calm Grid' },
]

export const ANIMATION_SPEEDS = [
  { id: 'slow', labelKm: 'យឺត', labelEn: 'Slow', multiplier: 1.45 },
  { id: 'normal', labelKm: 'មធ្យម', labelEn: 'Normal', multiplier: 1 },
  { id: 'fast', labelKm: 'រស់រវើក', labelEn: 'Lively', multiplier: 0.62 },
]

export const MUSIC_TRACKS = [
  { id: 'off', labelKm: 'បិទភ្លេង', labelEn: 'Off', descKm: 'ស្ងាត់', descEn: 'Silent' },
  {
    id: 'piano',
    labelKm: 'ព្យាណូស្រទន់',
    labelEn: 'Soft Pad',
    descKm: 'កក់ក្តៅ ស្ងប់អារម្មណ៍',
    descEn: 'Warm ambient chords',
  },
  {
    id: 'rain',
    labelKm: 'ភ្លៀងធ្លាក់ស្រាល',
    labelEn: 'Gentle Rain',
    descKm: 'សំឡេងភ្លៀងលើបង្អួច',
    descEn: 'Rainy window ambience',
  },
  {
    id: 'ocean',
    labelKm: 'រលកសមុទ្រ',
    labelEn: 'Ocean Tide',
    descKm: 'រលកបោកថ្នមៗ',
    descEn: 'Slow rolling surf',
  },
  {
    id: 'lofi',
    labelKm: 'ឡូហ្វាយកក់ក្តៅ',
    labelEn: 'Warm Lo-Fi',
    descKm: 'សំឡេងស្រទន់សម្រាប់ធ្វើការ',
    descEn: 'Mellow focus drone',
  },
  {
    id: 'chimes',
    labelKm: 'កណ្តឹងខ្យល់',
    labelEn: 'Morning Chimes',
    descKm: 'សំឡេងកណ្តឹងថ្លា',
    descEn: 'Soft pentatonic tones',
  },
  {
    id: 'breeze',
    labelKm: 'ខ្យល់រាត្រី',
    labelEn: 'Night Breeze',
    descKm: 'ខ្យល់បក់ល្ហើយៗ',
    descEn: 'Airy calm wind',
  },
  {
    id: 'custom',
    labelKm: 'ភ្លេងផ្ទាល់ខ្លួន',
    labelEn: 'My Audio File',
    descKm: 'បញ្ចូល MP3 / WAV / OGG',
    descEn: 'Upload MP3 / WAV / OGG',
  },
]

export const ACCENT_COLORS = [
  {
    id: 'teal',
    labelKm: 'បៃតងទឹក',
    labelEn: 'Teal',
    main: '#0f766e',
    hover: '#115e59',
    soft: 'rgba(15, 118, 110, 0.12)',
    softDark: 'rgba(45, 212, 191, 0.16)',
    textLight: '#0f766e',
    textDark: '#5eead4',
    ring: 'rgba(15, 118, 110, 0.35)',
  },
  {
    id: 'blue',
    labelKm: 'ខៀវ',
    labelEn: 'Blue',
    main: '#1d4ed8',
    hover: '#1e40af',
    soft: 'rgba(29, 78, 216, 0.11)',
    softDark: 'rgba(96, 165, 250, 0.16)',
    textLight: '#1d4ed8',
    textDark: '#93c5fd',
    ring: 'rgba(37, 99, 235, 0.35)',
  },
  {
    id: 'emerald',
    labelKm: 'បៃតង',
    labelEn: 'Green',
    main: '#047857',
    hover: '#065f46',
    soft: 'rgba(4, 120, 87, 0.12)',
    softDark: 'rgba(52, 211, 153, 0.16)',
    textLight: '#047857',
    textDark: '#6ee7b7',
    ring: 'rgba(16, 185, 129, 0.35)',
  },
  {
    id: 'indigo',
    labelKm: 'ស្វាយខៀវ',
    labelEn: 'Indigo',
    main: '#4338ca',
    hover: '#3730a3',
    soft: 'rgba(67, 56, 202, 0.11)',
    softDark: 'rgba(129, 140, 248, 0.17)',
    textLight: '#4338ca',
    textDark: '#a5b4fc',
    ring: 'rgba(79, 70, 229, 0.35)',
  },
  {
    id: 'amber',
    labelKm: 'ទឹកក្រូច',
    labelEn: 'Amber',
    main: '#b45309',
    hover: '#92400e',
    soft: 'rgba(217, 119, 6, 0.14)',
    softDark: 'rgba(251, 191, 36, 0.16)',
    textLight: '#b45309',
    textDark: '#fcd34d',
    ring: 'rgba(217, 119, 6, 0.35)',
  },
  {
    id: 'rose',
    labelKm: 'ផ្កាឈូក',
    labelEn: 'Rose',
    main: '#be123c',
    hover: '#9f1239',
    soft: 'rgba(225, 29, 72, 0.11)',
    softDark: 'rgba(251, 113, 133, 0.16)',
    textLight: '#be123c',
    textDark: '#fda4af',
    ring: 'rgba(225, 29, 72, 0.35)',
  },
  {
    id: 'violet',
    labelKm: 'ស្វាយ',
    labelEn: 'Violet',
    main: '#6d28d9',
    hover: '#5b21b6',
    soft: 'rgba(109, 40, 217, 0.11)',
    softDark: 'rgba(167, 139, 250, 0.16)',
    textLight: '#6d28d9',
    textDark: '#c4b5fd',
    ring: 'rgba(124, 58, 237, 0.35)',
  },
  {
    id: 'slate',
    labelKm: 'ប្រផេះ',
    labelEn: 'Slate',
    main: '#334155',
    hover: '#1e293b',
    soft: 'rgba(51, 65, 85, 0.12)',
    softDark: 'rgba(148, 163, 184, 0.18)',
    textLight: '#334155',
    textDark: '#cbd5e1',
    ring: 'rgba(71, 85, 105, 0.35)',
  },
]

export function getPreset(id) {
  return BACKGROUND_PRESETS.find((p) => p.id === id) || BACKGROUND_PRESETS[0]
}

export function getSpeedMultiplier(speedId) {
  return ANIMATION_SPEEDS.find((s) => s.id === speedId)?.multiplier || 1
}

export function getMusicTrack(trackId) {
  return MUSIC_TRACKS.find((t) => t.id === trackId) || MUSIC_TRACKS[0]
}

export function getAccent(id) {
  return ACCENT_COLORS.find((c) => c.id === id) || ACCENT_COLORS[0]
}

export function applyAccentVariables(accentId, isDark) {
  const accent = getAccent(accentId)
  const root = document.documentElement
  root.style.setProperty('--accent', accent.main)
  root.style.setProperty('--accent-hover', accent.hover)
  root.style.setProperty('--accent-soft', isDark ? accent.softDark : accent.soft)
  root.style.setProperty('--accent-text', isDark ? accent.textDark : accent.textLight)
  root.style.setProperty('--accent-ring', accent.ring)
}
