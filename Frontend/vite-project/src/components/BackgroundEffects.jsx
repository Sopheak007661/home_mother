import { getSpeedMultiplier } from '../lib/appearance'

const PARTICLES = [
  { left: '8%', top: '86%', size: 5, delay: '0s', dur: 11 },
  { left: '16%', top: '72%', size: 4, delay: '2.1s', dur: 14 },
  { left: '24%', top: '90%', size: 6, delay: '4.3s', dur: 12 },
  { left: '33%', top: '65%', size: 3, delay: '1.2s', dur: 15 },
  { left: '42%', top: '82%', size: 5, delay: '5.5s', dur: 13 },
  { left: '51%', top: '76%', size: 4, delay: '3.0s', dur: 10 },
  { left: '60%', top: '92%', size: 7, delay: '0.8s', dur: 16 },
  { left: '68%', top: '68%', size: 4, delay: '6.2s', dur: 12 },
  { left: '76%', top: '84%', size: 5, delay: '2.8s', dur: 14 },
  { left: '84%', top: '74%', size: 3, delay: '4.9s', dur: 11 },
  { left: '91%', top: '88%', size: 6, delay: '1.7s', dur: 15 },
  { left: '12%', top: '48%', size: 4, delay: '3.6s', dur: 13 },
  { left: '29%', top: '52%', size: 3, delay: '5.1s', dur: 12 },
  { left: '47%', top: '44%', size: 5, delay: '0.4s', dur: 14 },
  { left: '64%', top: '49%', size: 4, delay: '4.0s', dur: 11 },
  { left: '81%', top: '42%', size: 5, delay: '2.4s', dur: 13 },
]

const STARS = [
  { left: '6%', top: '12%', size: 2.5, delay: '0s', dur: 3.8 },
  { left: '14%', top: '28%', size: 2, delay: '1.4s', dur: 4.5 },
  { left: '22%', top: '9%', size: 3, delay: '0.6s', dur: 3.2 },
  { left: '31%', top: '34%', size: 2, delay: '2.2s', dur: 5.1 },
  { left: '39%', top: '15%', size: 2.5, delay: '1.1s', dur: 4.0 },
  { left: '48%', top: '24%', size: 2, delay: '3.1s', dur: 4.8 },
  { left: '56%', top: '8%', size: 3, delay: '0.4s', dur: 3.6 },
  { left: '63%', top: '31%', size: 2, delay: '2.6s', dur: 4.2 },
  { left: '72%', top: '16%', size: 2.5, delay: '1.8s', dur: 3.9 },
  { left: '80%', top: '26%', size: 2, delay: '0.9s', dur: 4.6 },
  { left: '88%', top: '11%', size: 3, delay: '2.9s', dur: 3.4 },
  { left: '94%', top: '38%', size: 2, delay: '1.5s', dur: 5.0 },
  { left: '10%', top: '58%', size: 2, delay: '2.0s', dur: 4.4 },
  { left: '26%', top: '66%', size: 2.5, delay: '0.3s', dur: 3.7 },
  { left: '44%', top: '54%', size: 2, delay: '2.8s', dur: 4.9 },
  { left: '59%', top: '62%', size: 2.5, delay: '1.2s', dur: 3.5 },
  { left: '74%', top: '56%', size: 2, delay: '3.4s', dur: 4.3 },
  { left: '86%', top: '70%', size: 2.5, delay: '0.7s', dur: 4.1 },
]

const BOKEH = [
  { left: '6%', top: '10%', size: 160, delay: '0s', dur: 11 },
  { left: '72%', top: '6%', size: 210, delay: '2s', dur: 13 },
  { left: '34%', top: '58%', size: 180, delay: '4s', dur: 12 },
  { left: '78%', top: '60%', size: 140, delay: '1.5s', dur: 10 },
  { left: '16%', top: '68%', size: 120, delay: '3s', dur: 14 },
]

/**
 * Pure CSS/SVG GPU-accelerated ambient background animation layer.
 * Uses only transform & opacity so it stays silky smooth on phones.
 */
export function BackgroundEffects({
  animation = 'none',
  speed = 'slow',
  orbs = ['#2dd4bf', '#38bdf8', '#a78bfa'],
  darkMode = false,
  compact = false,
}) {
  if (!animation || animation === 'none') return null

  const mult = getSpeedMultiplier(speed)
  const c1 = orbs[0] || '#2dd4bf'
  const c2 = orbs[1] || '#38bdf8'
  const c3 = orbs[2] || '#a78bfa'
  const scaleFactor = compact ? 0.45 : 1

  if (animation === 'aurora') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute -left-1/4 -top-1/4 h-[85%] w-[95%] rounded-full blur-3xl"
          style={{
            background: `radial-gradient(ellipse at center, ${c1} 0%, transparent 65%)`,
            opacity: darkMode ? 0.34 : 0.28,
            animation: `bgAuroraDriftA ${18 * mult}s ease-in-out infinite`,
          }}
        />
        <div
          className="absolute -bottom-1/4 -right-1/4 h-[85%] w-[95%] rounded-full blur-3xl"
          style={{
            background: `radial-gradient(ellipse at center, ${c2} 0%, transparent 65%)`,
            opacity: darkMode ? 0.32 : 0.25,
            animation: `bgAuroraDriftB ${22 * mult}s ease-in-out infinite`,
          }}
        />
        <div
          className="absolute left-[18%] top-[28%] h-[65%] w-[70%] rounded-full blur-3xl"
          style={{
            background: `radial-gradient(ellipse at center, ${c3} 0%, transparent 68%)`,
            opacity: darkMode ? 0.24 : 0.18,
            animation: `bgAuroraDriftA ${26 * mult}s ease-in-out infinite reverse`,
          }}
        />
      </div>
    )
  }

  if (animation === 'orbs') {
    const s1 = Math.round(380 * scaleFactor)
    const s2 = Math.round(320 * scaleFactor)
    const s3 = Math.round(280 * scaleFactor)
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute left-[6%] top-[10%] rounded-full blur-2xl"
          style={{
            width: `${s1}px`,
            height: `${s1}px`,
            background: `radial-gradient(circle, ${c1} 0%, transparent 70%)`,
            opacity: darkMode ? 0.38 : 0.32,
            animation: `bgOrbFloat1 ${16 * mult}s ease-in-out infinite`,
          }}
        />
        <div
          className="absolute bottom-[8%] right-[8%] rounded-full blur-2xl"
          style={{
            width: `${s2}px`,
            height: `${s2}px`,
            background: `radial-gradient(circle, ${c2} 0%, transparent 70%)`,
            opacity: darkMode ? 0.36 : 0.28,
            animation: `bgOrbFloat2 ${19 * mult}s ease-in-out infinite`,
          }}
        />
        <div
          className="absolute left-[46%] top-[42%] rounded-full blur-2xl"
          style={{
            width: `${s3}px`,
            height: `${s3}px`,
            background: `radial-gradient(circle, ${c3} 0%, transparent 72%)`,
            opacity: darkMode ? 0.28 : 0.22,
            animation: `bgOrbFloat1 ${23 * mult}s ease-in-out infinite reverse`,
          }}
        />
      </div>
    )
  }

  if (animation === 'particles') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className="absolute rounded-full"
            style={{
              left: p.left,
              top: p.top,
              width: `${compact ? Math.max(2, p.size - 1) : p.size}px`,
              height: `${compact ? Math.max(2, p.size - 1) : p.size}px`,
              backgroundColor: idx % 3 === 0 ? c1 : idx % 3 === 1 ? c2 : c3,
              boxShadow: `0 0 ${compact ? 6 : 10}px ${idx % 2 === 0 ? c1 : c2}`,
              animation: `bgParticleRise ${p.dur * mult}s linear ${p.delay} infinite`,
            }}
          />
        ))}
      </div>
    )
  }

  if (animation === 'waves') {
    const waveHeight = compact ? '48%' : '38%'
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute inset-x-0 bottom-0 flex w-[200%]"
          style={{
            height: waveHeight,
            opacity: darkMode ? 0.3 : 0.26,
            animation: `bgWaveSlide ${18 * mult}s linear infinite`,
          }}
        >
          <svg viewBox="0 0 1200 220" preserveAspectRatio="none" className="h-full w-1/2">
            <path
              d="M0,120 C200,40 400,190 600,110 C800,30 1000,180 1200,120 L1200,220 L0,220 Z"
              fill={c1}
            />
          </svg>
          <svg viewBox="0 0 1200 220" preserveAspectRatio="none" className="h-full w-1/2">
            <path
              d="M0,120 C200,40 400,190 600,110 C800,30 1000,180 1200,120 L1200,220 L0,220 Z"
              fill={c1}
            />
          </svg>
        </div>
        <div
          className="absolute inset-x-0 bottom-0 flex w-[200%]"
          style={{
            height: compact ? '38%' : '29%',
            opacity: darkMode ? 0.26 : 0.22,
            animation: `bgWaveSlide ${13 * mult}s linear infinite reverse`,
          }}
        >
          <svg viewBox="0 0 1200 220" preserveAspectRatio="none" className="h-full w-1/2">
            <path
              d="M0,140 C240,70 380,195 600,130 C820,65 960,185 1200,140 L1200,220 L0,220 Z"
              fill={c2}
            />
          </svg>
          <svg viewBox="0 0 1200 220" preserveAspectRatio="none" className="h-full w-1/2">
            <path
              d="M0,140 C240,70 380,195 600,130 C820,65 960,185 1200,140 L1200,220 L0,220 Z"
              fill={c2}
            />
          </svg>
        </div>
      </div>
    )
  }

  if (animation === 'stars') {
    const starColor = darkMode ? '#f8fafc' : c2
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {STARS.map((s, idx) => (
          <span
            key={idx}
            className="absolute rounded-full"
            style={{
              left: s.left,
              top: s.top,
              width: `${compact ? Math.max(1.8, s.size * 0.85) : s.size * 1.4}px`,
              height: `${compact ? Math.max(1.8, s.size * 0.85) : s.size * 1.4}px`,
              backgroundColor: idx % 4 === 0 ? c1 : starColor,
              boxShadow: `0 0 ${compact ? 4 : 8}px ${starColor}`,
              animation: `bgStarTwinkle ${s.dur * mult}s ease-in-out ${s.delay} infinite`,
            }}
          />
        ))}
      </div>
    )
  }

  if (animation === 'bokeh') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {BOKEH.map((b, idx) => (
          <span
            key={idx}
            className="absolute rounded-full border"
            style={{
              left: b.left,
              top: b.top,
              width: `${Math.round(b.size * scaleFactor)}px`,
              height: `${Math.round(b.size * scaleFactor)}px`,
              borderColor: idx % 2 === 0 ? c1 : c2,
              background: `radial-gradient(circle, ${idx % 3 === 0 ? c1 : idx % 3 === 1 ? c2 : c3}55 0%, transparent 72%)`,
              animation: `bgBokehPulse ${b.dur * mult}s ease-in-out ${b.delay} infinite`,
            }}
          />
        ))}
      </div>
    )
  }

  if (animation === 'grid') {
    const gridColor = darkMode ? 'rgba(226, 232, 240, 0.2)' : 'rgba(51, 65, 85, 0.14)'
    const spacing = compact ? 18 : 34
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute -inset-6"
          style={{
            backgroundImage: `radial-gradient(${gridColor} 1.4px, transparent 1.4px)`,
            backgroundSize: `${spacing}px ${spacing}px`,
            animation: `bgGridShift ${14 * mult}s ease-in-out infinite`,
          }}
        />
        <div
          className="absolute left-1/4 top-1/4 h-[60%] w-[60%] rounded-full blur-3xl"
          style={{
            background: `radial-gradient(circle, ${c1} 0%, transparent 70%)`,
            opacity: darkMode ? 0.22 : 0.16,
            animation: `bgOrbFloat2 ${20 * mult}s ease-in-out infinite`,
          }}
        />
      </div>
    )
  }

  return null
}
