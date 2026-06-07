import type { Connection } from '../../lib/types'

interface Props {
  bin: string
  name: string
  connections: Connection[]
  kScore: number
}

function nodeColor(score?: number): string {
  if (score === undefined) return '#6b7280'
  if (score >= 75) return '#16a34a'
  if (score >= 50) return '#d97706'
  return '#dc2626'
}

const DEMO_SCORES: Record<string, { score: number; label: string }> = {
  '230940004321': { score: 31, label: 'Каспий Импорт' },
  '190640007654': { score: 19, label: 'Орда Трейд' },
}

export default function ConnectionGraph({ bin, name, connections, kScore }: Props) {
  if (connections.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mb-3">
          <svg viewBox="0 0 24 24" className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p className="font-semibold text-gray-900 mb-1">Связей не выявлено</p>
        <p className="text-sm text-gray-500 max-w-xs">Аффилированных компаний, общих учредителей или связей с ненадёжными контрагентами не обнаружено.</p>
      </div>
    )
  }

  // Build graph for connected companies
  // Layout: founder (Ким А.В.) at top center, connected companies below
  const W = 480
  const H = 240

  const founder = { x: W / 2, y: 60, label: 'Ким А.В.', sub: 'Учредитель', color: '#4b5563', textColor: 'white' }

  const allCompanies = [
    { bin, name, x: W / 2 - 130, y: 180, score: kScore, isCurrent: true },
    ...connections.map((c, i) => ({
      bin: c.bin,
      name: c.name.replace('ТОО «', '').replace('»', ''),
      x: W / 2 + 130,
      y: 180,
      score: DEMO_SCORES[c.bin]?.score ?? 30,
      isCurrent: false,
    })),
  ]

  return (
    <div className="space-y-4">
      {/* Warning banner */}
      <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
        <svg className="w-5 h-5 text-red-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <div>
          <p className="text-sm font-bold text-red-800">Обнаружена аффилированность</p>
          <p className="text-xs text-red-600 mt-0.5">
            Выявлен общий учредитель (<strong>Ким А.В.</strong>) между {connections.length + 1} компаниями.
            Обе входят в зону высокого риска по признакам фиктивной деятельности.
          </p>
        </div>
      </div>

      {/* SVG Graph */}
      <div className="bg-gray-50 border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-4 pt-3 pb-1">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Схема связей · уровень 1</p>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ maxHeight: 240 }}>
          {/* Lines from founder to companies */}
          {allCompanies.map((c, i) => (
            <g key={c.bin}>
              <line
                x1={founder.x} y1={founder.y + 24}
                x2={c.x} y2={c.y - 24}
                stroke="#dc2626" strokeWidth="1.5" strokeDasharray="4,3" opacity="0.6"
              />
              {/* Relation label */}
              <text
                x={(founder.x + c.x) / 2}
                y={(founder.y + c.y) / 2}
                textAnchor="middle" fontSize="9"
                fill="#dc2626" fontWeight="500"
              >
                учредитель
              </text>
            </g>
          ))}

          {/* Horizontal link between companies */}
          {allCompanies.length >= 2 && (
            <line
              x1={allCompanies[0].x + 56} y1={allCompanies[0].y}
              x2={allCompanies[1].x - 56} y2={allCompanies[1].y}
              stroke="#f87171" strokeWidth="1" strokeDasharray="3,3" opacity="0.5"
            />
          )}

          {/* Founder node */}
          <g>
            <circle cx={founder.x} cy={founder.y} r="22" fill={founder.color} />
            <text x={founder.x} y={founder.y - 1} textAnchor="middle" fontSize="9" fill="white" fontWeight="700">
              {founder.label}
            </text>
            <text x={founder.x} y={founder.y + 10} textAnchor="middle" fontSize="7" fill="#d1d5db">
              {founder.sub}
            </text>
          </g>

          {/* Company nodes */}
          {allCompanies.map(c => {
            const color = nodeColor(c.score)
            const shortName = c.name.length > 14 ? c.name.slice(0, 12) + '…' : c.name
            return (
              <g key={c.bin}>
                <rect x={c.x - 56} y={c.y - 22} width="112" height="44" rx="10"
                  fill={c.isCurrent ? color : '#fee2e2'}
                  stroke={c.isCurrent ? color : '#fca5a5'}
                  strokeWidth={c.isCurrent ? 2 : 1}
                />
                <text x={c.x} y={c.y - 8} textAnchor="middle" fontSize="9" fontWeight="700"
                  fill={c.isCurrent ? 'white' : '#991b1b'}>
                  {shortName}
                </text>
                <text x={c.x} y={c.y + 4} textAnchor="middle" fontSize="8"
                  fill={c.isCurrent ? 'rgba(255,255,255,0.8)' : '#dc2626'}>
                  K-Score: {c.score}
                </text>
                {c.isCurrent && (
                  <text x={c.x} y={c.y + 16} textAnchor="middle" fontSize="7"
                    fill="rgba(255,255,255,0.7)">● текущий
                  </text>
                )}
              </g>
            )
          })}
        </svg>
      </div>

      {/* Table of connections */}
      <div className="border border-gray-200 rounded-xl overflow-hidden">
        <div className="bg-gray-50 px-4 py-2 border-b border-gray-100">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Список связей</p>
        </div>
        <div className="divide-y divide-gray-50">
          {connections.map(c => (
            <div key={c.bin} className="px-4 py-3 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-gray-900">{c.name}</p>
                <p className="text-xs text-gray-400">БИН {c.bin} · {c.relation}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-medium text-red-700 bg-red-50 px-2 py-0.5 rounded-full border border-red-200">
                  K-Score {DEMO_SCORES[c.bin]?.score ?? '—'}
                </span>
                <span className="text-xs text-gray-400">Уровень {c.level}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="text-xs text-gray-400 text-center">
        Данные о связях из: egov.kz, kgd.gov.kz, stat.gov.kz
      </p>
    </div>
  )
}
