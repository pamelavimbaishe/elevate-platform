import React, { useId, useMemo, useState } from 'react'

type Point = { label: string; value: number; value2?: number }

function useNiceMax(max: number) {
  if (max <= 0) return 10
  const pow = Math.pow(10, Math.floor(Math.log10(max)))
  const n = max / pow
  const nice = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10
  return nice * pow
}

export function AreaTrendChart({
  data,
  color = '#1f4a3a',
  color2 = '#c86b4f',
  height = 280,
  showSecond = false,
  valueSuffix = '%',
  labels = ['Goals completed', 'Onboarding'],
}: {
  data: Point[]
  color?: string
  color2?: string
  height?: number
  showSecond?: boolean
  valueSuffix?: string
  labels?: [string, string]
}) {
  const uid = useId().replace(/:/g, '')
  const [hover, setHover] = useState<number | null>(null)
  const w = 760
  const h = height
  const pad = { top: 20, right: 24, bottom: 34, left: 44 }
  const iw = w - pad.left - pad.right
  const ih = h - pad.top - pad.bottom
  const rawMax = Math.max(1, ...data.map(d => Math.max(d.value, d.value2 ?? 0)))
  const yMax = useNiceMax(rawMax * 1.15)
  const x = (i: number) => pad.left + (i * iw) / Math.max(1, data.length - 1)
  const y = (v: number) => pad.top + ih - (v / yMax) * ih
  const line = (key: 'value' | 'value2') =>
    data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${x(i).toFixed(1)} ${y((d[key] ?? 0)).toFixed(1)}`).join(' ')
  const area = (key: 'value' | 'value2') => {
    if (!data.length) return ''
    const top = data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${x(i).toFixed(1)} ${y((d[key] ?? 0)).toFixed(1)}`).join(' ')
    return `${top} L ${x(data.length - 1).toFixed(1)} ${(pad.top + ih).toFixed(1)} L ${x(0).toFixed(1)} ${(pad.top + ih).toFixed(1)} Z`
  }
  const ticks = Array.from({ length: 5 }, (_, i) => Math.round((yMax * i) / 4))
  const hoverPoint = hover !== null ? data[hover] : null

  return (
    <div className="chart-wrap" style={{ position: 'relative' }}>
      <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} role="img" aria-label="Performance trend chart"
        onMouseLeave={() => setHover(null)}>
        <defs>
          <linearGradient id={`${uid}-g1`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.28" />
            <stop offset="100%" stopColor={color} stopOpacity="0.0" />
          </linearGradient>
          <linearGradient id={`${uid}-g2`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color2} stopOpacity="0.22" />
            <stop offset="100%" stopColor={color2} stopOpacity="0.0" />
          </linearGradient>
          <filter id={`${uid}-shadow`} x="-5%" y="-10%" width="110%" height="130%">
            <feDropShadow dx="0" dy="6" stdDeviation="4" floodColor={color} floodOpacity="0.12" />
          </filter>
        </defs>
        {ticks.map((t, i) => (
          <g key={i}>
            <line x1={pad.left} x2={w - pad.right} y1={y(t)} y2={y(t)} stroke="#e7e5e0" strokeDasharray={i === 0 ? '' : '4 5'} />
            <text x={pad.left - 10} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#7a8580">{t}{valueSuffix}</text>
          </g>
        ))}
        {data.map((d, i) => (
          <g key={i}>
            <text x={x(i)} y={h - 8} textAnchor="middle" fontSize="11" fill="#7a8580">{d.label}</text>
            <rect x={x(i) - iw / Math.max(1, data.length - 1) / 2} y={pad.top} width={iw / Math.max(1, data.length - 1)} height={ih}
              fill="transparent" onMouseEnter={() => setHover(i)} />
          </g>
        ))}
        {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={pad.top} y2={pad.top + ih} stroke="#cfcac2" strokeDasharray="4 4" />}
        <path d={area('value')} fill={`url(#${uid}-g1)`} />
        {showSecond && <path d={area('value2')} fill={`url(#${uid}-g2)`} />}
        <path d={line('value')} fill="none" stroke={color} strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round" filter={`url(#${uid}-shadow)`} />
        {showSecond && <path d={line('value2')} fill="none" stroke={color2} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />}
        {data.map((d, i) => (
          <g key={i}>
            <circle cx={x(i)} cy={y(d.value)} r={hover === i ? 5 : 3.5} fill="#fff" stroke={color} strokeWidth="2" />
            {showSecond && <circle cx={x(i)} cy={y(d.value2 ?? 0)} r={hover === i ? 4.5 : 3} fill="#fff" stroke={color2} strokeWidth="2" />}
          </g>
        ))}
      </svg>
      {hoverPoint && hover !== null && (
        <div className="chart-tooltip-float" style={{ left: `${(x(hover) / w) * 100}%` }}>
          <div className="chart-tooltip">
            <div className="chart-tooltip-label">{hoverPoint.label}</div>
            <div className="chart-tooltip-row"><span style={{ display:'inline-flex',alignItems:'center',gap:8 }}><span className="dot" style={{ background: color }} />{labels[0]}</span><span className="chart-tooltip-value">{hoverPoint.value}{valueSuffix}</span></div>
            {showSecond && <div className="chart-tooltip-row"><span style={{ display:'inline-flex',alignItems:'center',gap:8 }}><span className="dot" style={{ background: color2 }} />{labels[1]}</span><span className="chart-tooltip-value">{hoverPoint.value2 ?? 0}{valueSuffix}</span></div>}
          </div>
        </div>
      )}
    </div>
  )
}

export function DonutChart({
  value,
  total,
  label,
  color = '#1f4a3a',
  track = '#eceae6',
  size = 190,
  thickness = 16,
  centerValue,
  centerLabel,
}: {
  value: number
  total: number
  label?: string
  color?: string
  track?: string
  size?: number
  thickness?: number
  centerValue?: string
  centerLabel?: string
}) {
  const uid = useId().replace(/:/g, '')
  const r = (size - thickness) / 2
  const c = 2 * Math.PI * r
  const pct = total > 0 ? Math.min(1, Math.max(0, value / total)) : 0
  const offset = c * (1 - pct)
  return (
    <div style={{ width: size, margin: '0 auto', position: 'relative' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id={`${uid}-dg`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity="1" />
            <stop offset="100%" stopColor={color} stopOpacity="0.65" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={thickness} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke={`url(#${uid}-dg)`} strokeWidth={thickness}
          strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round" transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 0.8s ease' }}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: '-0.03em', color: '#1a1f1c', lineHeight: 1 }}>{centerValue ?? `${Math.round(pct * 100)}%`}</div>
        <div style={{ fontSize: 10, color: '#6e7a74', marginTop: 7, textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 700 }}>{centerLabel ?? label ?? 'Complete'}</div>
      </div>
    </div>
  )
}

export function HorizontalBarChart({
  items,
  color = '#1f4a3a',
  max,
  valueSuffix = '',
}: {
  items: { label: string; value: number; secondary?: string; color?: string }[]
  color?: string
  max?: number
  valueSuffix?: string
}) {
  const m = max ?? Math.max(1, ...items.map(i => i.value))
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {items.map((item) => {
        const pct = (item.value / m) * 100
        const c = item.color || color
        return (
          <div key={item.label}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 13, marginBottom: 8 }}>
              <span style={{ color: '#2f3a35', fontWeight: 500 }}>{item.label}</span>
              <span style={{ color: '#5a6661', fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>{item.secondary ?? `${item.value}${valueSuffix}`}</span>
            </div>
            <div style={{ height: 10, background: '#eceae6', borderRadius: 999, overflow: 'hidden', position: 'relative' }}>
              <div style={{ height: '100%', width: `${Math.max(pct, pct > 0 ? 2 : 0)}%`, background: `linear-gradient(90deg, ${c}, ${c}cc)`, borderRadius: 999, transition: 'width 0.7s ease' }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function VerticalBarChart({
  data,
  colors = ['#1f4a3a', '#c86b4f', '#c9a86a', '#4f8fcb'],
  height = 260,
}: {
  data: { label: string; value: number }[]
  colors?: string[]
  height?: number
}) {
  const w = 640
  const h = height
  const pad = { top: 16, right: 16, bottom: 36, left: 40 }
  const iw = w - pad.left - pad.right
  const ih = h - pad.top - pad.bottom
  const max = useNiceMax(Math.max(1, ...data.map(d => d.value)) * 1.15)
  const slot = iw / Math.max(1, data.length)
  const barW = Math.min(52, slot * 0.52)
  const ticks = Array.from({ length: 5 }, (_, i) => Math.round((max * i) / 4))

  return (
    <div className="chart-wrap">
      <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} role="img" aria-label="Bar chart">
        {ticks.map((t, i) => (
          <g key={i}>
            <line x1={pad.left} x2={w - pad.right} y1={pad.top + ih - (t / max) * ih} y2={pad.top + ih - (t / max) * ih} stroke="#e7e5e0" strokeDasharray={i === 0 ? '' : '4 5'} />
            <text x={pad.left - 10} y={pad.top + ih - (t / max) * ih + 4} textAnchor="end" fontSize="11" fill="#7a8580">{t}</text>
          </g>
        ))}
        {data.map((d, i) => {
          const bh = (d.value / max) * ih
          const x = pad.left + i * slot + (slot - barW) / 2
          const y = pad.top + ih - bh
          const fill = colors[i % colors.length]
          return (
            <g key={i}>
              <rect x={x} y={y} width={barW} height={Math.max(0, bh)} rx={6} fill={fill} opacity="0.9" />
              <rect x={x} y={y} width={barW} height={Math.min(bh, 6)} rx={6} fill={fill} />
              <text x={pad.left + i * slot + slot / 2} y={h - 8} textAnchor="middle" fontSize="11" fill="#5f6a65">{d.label}</text>
              <text x={pad.left + i * slot + slot / 2} y={y - 7} textAnchor="middle" fontSize="11" fill="#44504b" fontWeight="600">{d.value}</text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export function InsightBars({
  items,
}: {
  items: { label: string; value: number; max: number; color: string; display?: string }[]
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {items.map((item) => {
        const pct = item.max > 0 ? (item.value / item.max) * 100 : 0
        return (
          <div key={item.label}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 8, fontSize: 13 }}>
              <span style={{ color: '#2f3a35', fontWeight: 500 }}>{item.label}</span>
              <span style={{ color: '#5f6964', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{item.display ?? item.value}</span>
            </div>
            <div style={{ height: 10, background: '#eceae6', borderRadius: 999, overflow: 'hidden' }}>
              <div style={{ width: `${pct}%`, height: '100%', background: `linear-gradient(90deg, ${item.color}, ${item.color}bb)`, borderRadius: 999, transition: 'width 0.7s ease' }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}
