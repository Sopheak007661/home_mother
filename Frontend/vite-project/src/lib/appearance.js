export const DEFAULT_APPEARANCE = {
  background_preset: 'clean',
  accent_color: 'teal',
  theme_mode: 'light',
  has_background_image: false,
  background_image_url: null,
}

export const BACKGROUND_PRESETS = [
  {
    id: 'clean',
    labelKm: 'ស្អាត',
    labelEn: 'Clean',
    swatch: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
    lightBg: 'linear-gradient(180deg, #f4f7fa 0%, #eef2f7 100%)',
    darkBg: 'linear-gradient(180deg, #0b1120 0%, #0f172a 100%)',
  },
  {
    id: 'ocean',
    labelKm: 'សមុទ្រ',
    labelEn: 'Ocean',
    swatch: 'linear-gradient(135deg, #ccfbf1 0%, #bae6fd 50%, #dbeafe 100%)',
    lightBg:
      'radial-gradient(circle at 12% 10%, rgba(20, 184, 166, 0.22), transparent 46%), radial-gradient(circle at 88% 18%, rgba(56, 189, 248, 0.24), transparent 48%), linear-gradient(180deg, #ecfeff 0%, #f0f9ff 100%)',
    darkBg:
      'radial-gradient(circle at 12% 10%, rgba(20, 184, 166, 0.22), transparent 46%), radial-gradient(circle at 88% 18%, rgba(14, 165, 233, 0.22), transparent 48%), linear-gradient(180deg, #062129 0%, #081826 100%)',
  },
  {
    id: 'sky',
    labelKm: 'មេឃ',
    labelEn: 'Sky',
    swatch: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 55%, #e0e7ff 100%)',
    lightBg:
      'radial-gradient(circle at 18% 8%, rgba(59, 130, 246, 0.22), transparent 48%), radial-gradient(circle at 82% 85%, rgba(99, 102, 241, 0.16), transparent 46%), linear-gradient(180deg, #eff6ff 0%, #eef2ff 100%)',
    darkBg:
      'radial-gradient(circle at 18% 8%, rgba(59, 130, 246, 0.25), transparent 48%), radial-gradient(circle at 82% 85%, rgba(99, 102, 241, 0.18), transparent 46%), linear-gradient(180deg, #0b1630 0%, #10172f 100%)',
  },
  {
    id: 'meadow',
    labelKm: 'បៃតង',
    labelEn: 'Meadow',
    swatch: 'linear-gradient(135deg, #d1fae5 0%, #bbf7d0 55%, #ecfccb 100%)',
    lightBg:
      'radial-gradient(circle at 15% 15%, rgba(16, 185, 129, 0.22), transparent 46%), radial-gradient(circle at 86% 20%, rgba(132, 204, 22, 0.18), transparent 44%), linear-gradient(180deg, #ecfdf5 0%, #f0fdf4 100%)',
    darkBg:
      'radial-gradient(circle at 15% 15%, rgba(16, 185, 129, 0.2), transparent 46%), radial-gradient(circle at 86% 20%, rgba(34, 197, 94, 0.16), transparent 44%), linear-gradient(180deg, #071e18 0%, #0b1f16 100%)',
  },
  {
    id: 'sunset',
    labelKm: 'ថ្ងៃលិច',
    labelEn: 'Sunset',
    swatch: 'linear-gradient(135deg, #ffedd5 0%, #fed7aa 52%, #fecdd3 100%)',
    lightBg:
      'radial-gradient(circle at 12% 14%, rgba(251, 146, 60, 0.26), transparent 46%), radial-gradient(circle at 88% 12%, rgba(244, 63, 94, 0.18), transparent 46%), linear-gradient(180deg, #fff7ed 0%, #fff1f2 100%)',
    darkBg:
      'radial-gradient(circle at 12% 14%, rgba(249, 115, 22, 0.22), transparent 46%), radial-gradient(circle at 88% 12%, rgba(225, 29, 72, 0.18), transparent 46%), linear-gradient(180deg, #23110d 0%, #1e0f17 100%)',
  },
  {
    id: 'lavender',
    labelKm: 'ផ្កា',
    labelEn: 'Lavender',
    swatch: 'linear-gradient(135deg, #ede9fe 0%, #ddd6fe 55%, #fae8ff 100%)',
    lightBg:
      'radial-gradient(circle at 15% 12%, rgba(139, 92, 246, 0.22), transparent 46%), radial-gradient(circle at 86% 80%, rgba(217, 70, 239, 0.16), transparent 46%), linear-gradient(180deg, #f5f3ff 0%, #fdf4ff 100%)',
    darkBg:
      'radial-gradient(circle at 15% 12%, rgba(139, 92, 246, 0.22), transparent 46%), radial-gradient(circle at 86% 80%, rgba(192, 38, 211, 0.16), transparent 46%), linear-gradient(180deg, #161029 0%, #1c1026 100%)',
  },
  {
    id: 'sand',
    labelKm: 'ខ្សាច់',
    labelEn: 'Sand',
    swatch: 'linear-gradient(135deg, #fef3c7 0%, #f5f5f4 55%, #fde68a 100%)',
    lightBg:
      'radial-gradient(circle at 20% 10%, rgba(245, 158, 11, 0.16), transparent 48%), radial-gradient(circle at 85% 90%, rgba(168, 162, 158, 0.2), transparent 46%), linear-gradient(180deg, #fafaf9 0%, #fef9ee 100%)',
    darkBg:
      'radial-gradient(circle at 20% 10%, rgba(217, 119, 6, 0.16), transparent 48%), radial-gradient(circle at 85% 90%, rgba(120, 113, 108, 0.18), transparent 46%), linear-gradient(180deg, #181512 0%, #1c1917 100%)',
  },
  {
    id: 'slate',
    labelKm: 'ថ្ម',
    labelEn: 'Slate',
    swatch: 'linear-gradient(135deg, #cbd5e1 0%, #94a3b8 55%, #64748b 100%)',
    lightBg:
      'radial-gradient(circle at 16% 12%, rgba(100, 116, 139, 0.22), transparent 48%), radial-gradient(circle at 85% 84%, rgba(71, 85, 105, 0.16), transparent 46%), linear-gradient(180deg, #eef2f6 0%, #e2e8f0 100%)',
    darkBg:
      'radial-gradient(circle at 16% 12%, rgba(100, 116, 139, 0.25), transparent 48%), radial-gradient(circle at 85% 84%, rgba(51, 65, 85, 0.28), transparent 46%), linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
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
