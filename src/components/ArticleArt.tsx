import { useId } from 'react'
import type { ArticleArt as Art } from '../data/articles'

/** Illustrations vectorielles des articles (aucune image distante). */
export function ArticleArt({ art, className }: { art: Art; className?: string }) {
  const uid = useId().replace(/:/g, '')
  const g = `g${uid}`
  const waves = (y: number, color: string, opacity = 1) => (
    <path
      d={`M0 ${y} C 50 ${y - 12}, 100 ${y + 12}, 150 ${y} S 250 ${y - 12}, 300 ${y} S 400 ${y + 12}, 400 ${y} V200 H0 Z`}
      fill={color}
      fillOpacity={opacity}
    />
  )
  return (
    <svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      {art === 'sun' && (
        <>
          <defs>
            <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#bdeff9" />
              <stop offset="1" stopColor="#5cd6f0" />
            </linearGradient>
          </defs>
          <rect width="400" height="200" fill={`url(#${g})`} />
          <circle cx="290" cy="70" r="38" fill="#ffd36e" />
          <circle cx="290" cy="70" r="56" fill="#ffd36e" fillOpacity=".25" />
          {waves(130, '#27bfe0', 0.8)}
          {waves(155, '#129cbd')}
        </>
      )}
      {art === 'ph' && (
        <>
          <defs>
            <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#effbfe" />
              <stop offset="1" stopColor="#92e4f5" />
            </linearGradient>
          </defs>
          <rect width="400" height="200" fill={`url(#${g})`} />
          {['#ff8a65', '#ffb74d', '#ffe082', '#aed581', '#5cd6f0', '#27bfe0', '#7986cb'].map((c, i) => (
            <rect key={c} x={85 + i * 34} y={70} width="26" height="72" rx="8" fill={c} />
          ))}
          <path d="M200 40 l10 18 h-20 z" fill="#0a0b0c" />
          <text x="200" y="175" textAnchor="middle" fontSize="22" fontWeight="700" fill="#053a48" fontFamily="Inter Variable, sans-serif">
            pH 7,2 – 7,6
          </text>
        </>
      )}
      {art === 'moon' && (
        <>
          <defs>
            <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#020c10" />
              <stop offset="1" stopColor="#0b4f61" />
            </linearGradient>
          </defs>
          <rect width="400" height="200" fill={`url(#${g})`} />
          <circle cx="110" cy="70" r="30" fill="#e8f9fd" />
          <circle cx="124" cy="62" r="28" fill="#04161c" />
          {[
            [220, 40],
            [300, 70],
            [340, 30],
            [260, 95],
            [180, 100],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="2" fill="#fff" fillOpacity=".8" />
          ))}
          {waves(140, '#0b7d99', 0.7)}
          {waves(162, '#5cd6f0', 0.5)}
        </>
      )}
      {art === 'update' && (
        <>
          <defs>
            <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#0a0b0c" />
              <stop offset="1" stopColor="#0b7d99" />
            </linearGradient>
          </defs>
          <rect width="400" height="200" fill={`url(#${g})`} />
          <rect x="130" y="78" width="140" height="62" rx="24" fill="#1b1d20" stroke="#5cd6f0" strokeWidth="2" />
          <rect x="120" y="128" width="160" height="24" rx="12" fill="#0a0b0c" />
          <rect x="168" y="102" width="64" height="6" rx="3" fill="#5cd6f0" />
          <circle cx="300" cy="62" r="24" fill="#5cd6f0" />
          <path d="M300 50 v18 m-8 -8 l8 8 l8 -8" stroke="#0a0b0c" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {art === 'brush' && (
        <>
          <defs>
            <linearGradient id={g} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#dcf6fc" />
              <stop offset="1" stopColor="#bdeff9" />
            </linearGradient>
          </defs>
          <rect width="400" height="200" fill={`url(#${g})`} />
          <rect x="80" y="70" width="240" height="64" rx="32" fill="#5cd6f0" />
          {Array.from({ length: 11 }, (_, i) => (
            <rect key={i} x={98 + i * 20} y="70" width="6" height="64" fill="#27bfe0" />
          ))}
          <rect x="60" y="94" width="280" height="16" rx="8" fill="#0a0b0c" />
          {[
            [130, 160],
            [200, 170],
            [270, 158],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="6" fill="#fff" fillOpacity=".8" />
          ))}
        </>
      )}
      {art === 'drop' && (
        <>
          <defs>
            <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#c8f0e0" />
              <stop offset="1" stopColor="#5cd6f0" />
            </linearGradient>
          </defs>
          <rect width="400" height="200" fill={`url(#${g})`} />
          <path d="M200 30 C 200 30, 150 95, 150 125 a 50 50 0 0 0 100 0 C 250 95, 200 30, 200 30 Z" fill="#fff" fillOpacity=".9" />
          <path d="M178 120 a 24 24 0 0 0 18 26" stroke="#5cd6f0" strokeWidth="6" fill="none" strokeLinecap="round" />
          {waves(178, '#27bfe0', 0.6)}
        </>
      )}
    </svg>
  )
}
