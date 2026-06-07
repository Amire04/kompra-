import { Lock, CheckCircle, AlertTriangle, XCircle, ChevronRight, Building2, User, Briefcase, Users } from 'lucide-react'
import type { Counterparty, Flag } from '../../lib/types'

interface Props {
  counterparty: Counterparty
  onOpenFull: () => void
}

function KScoreRing({ score }: { score: number }) {
  const radius = 52
  const circ = 2 * Math.PI * radius
  const dash = (score / 100) * circ
  const color = score >= 75 ? '#16a34a' : score >= 50 ? '#d97706' : '#dc2626'
  const label = score >= 75 ? 'Низкий риск' : score >= 50 ? 'Средний риск' : 'Высокий риск'
  const textColor = score >= 75 ? 'text-green-600' : score >= 50 ? 'text-amber-600' : 'text-red-600'
  return (
    <div className="flex flex-col items-center gap-1">
      <svg width="128" height="128" viewBox="0 0 128 128">
        <circle cx="64" cy="64" r={radius} fill="none" stroke="#e5e7eb" strokeWidth="10" />
        <circle cx="64" cy="64" r={radius} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          transform="rotate(-90 64 64)" style={{ transition: 'stroke-dasharray 1s ease' }}
        />
        <text x="64" y="58" textAnchor="middle" fontSize="30" fontWeight="800" fill={color}>{score}</text>
        <text x="64" y="76" textAnchor="middle" fontSize="10" fill="#9ca3af" fontWeight="500">K-SCORE</text>
      </svg>
      <span className={`text-sm font-bold ${textColor}`}>{label}</span>
    </div>
  )
}

function RiskBadge({ level }: { level: string }) {
  const cfg: Record<string, string> = {
    'Низкий': 'bg-green-100 text-green-800 border-green-200',
    'Средний': 'bg-yellow-100 text-yellow-800 border-yellow-200',
    'Высокий': 'bg-red-100 text-red-800 border-red-200',
  }
  return (
    <span className={`inline-flex items-center px-2.5 py-1 text-xs font-bold rounded-full border ${cfg[level] ?? 'bg-gray-100 text-gray-700'}`}>
      {level} риск
    </span>
  )
}

function SectionLocked({ title, count }: { title: string; count?: number }) {
  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 bg-gray-50">
        <div className="flex items-center gap-2">
          <Lock size={13} className="text-gray-400" />
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{title}</span>
          {count !== undefined && count > 0 && (
            <span className="bg-red-100 text-red-700 text-xs font-bold px-1.5 py-0.5 rounded-full">{count}</span>
          )}
        </div>
        <span className="text-xs text-gray-400">Полный отчёт</span>
      </div>
      <div className="px-3 py-2 relative">
        <div className="blur-secret text-xs text-gray-400 leading-relaxed">
          Данные доступны в полном риск-отчёте Kompra — подробный анализ по всем источникам
        </div>
      </div>
    </div>
  )
}

export default function TeaserResult({ counterparty, onOpenFull }: Props) {
  const { name, bin, type, k_score, risk_level, flags, positives,
    oked, head, employees, size, registered_on, address, connections, sanctions } = counterparty

  const hasConnections = (connections?.length ?? 0) > 0
  const hasSanctions = (sanctions?.length ?? 0) > 0

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gray-50 border-b border-gray-200 px-5 py-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-white border border-gray-200 rounded-xl flex items-center justify-center shrink-0">
              <Building2 size={18} className="text-gray-500" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono text-gray-400 bg-gray-100 px-2 py-0.5 rounded">{bin}</span>
                <span className="text-xs text-gray-400">{type}</span>
              </div>
              <h3 className="text-base font-bold text-gray-900 leading-tight">{name}</h3>
            </div>
          </div>
          <RiskBadge level={risk_level} />
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* K-Score + Reg data side by side */}
        <div className="flex flex-col sm:flex-row gap-5">
          <div className="flex-shrink-0 flex justify-center">
            <KScoreRing score={k_score} />
          </div>

          {/* Registration data (OPEN in teaser per spec B) */}
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2.5">
              Регистрационные данные
            </p>
            <div className="space-y-1.5">
              {head && (
                <div className="flex items-center gap-2 text-sm">
                  <User size={13} className="text-gray-400 shrink-0" />
                  <span className="text-gray-500">Руководитель:</span>
                  <span className="font-medium text-gray-900">{head}</span>
                </div>
              )}
              {oked && (
                <div className="flex items-center gap-2 text-sm">
                  <Briefcase size={13} className="text-gray-400 shrink-0" />
                  <span className="text-gray-500">ОКЭД:</span>
                  <span className="font-medium text-gray-900">{oked}</span>
                </div>
              )}
              {employees !== undefined && (
                <div className="flex items-center gap-2 text-sm">
                  <Users size={13} className="text-gray-400 shrink-0" />
                  <span className="text-gray-500">Сотрудников:</span>
                  <span className="font-medium text-gray-900">{employees === 0 ? '0 (не указано)' : employees}</span>
                </div>
              )}
              {registered_on && (
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-gray-500 ml-[18px]">Регистрация:</span>
                  <span className="font-medium text-gray-900">
                    {new Date(registered_on).toLocaleDateString('ru-RU', { year: 'numeric', month: 'long' })}
                  </span>
                </div>
              )}
              {size && (
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-gray-500 ml-[18px]">Размерность:</span>
                  <span className="font-medium text-gray-900">{size}</span>
                </div>
              )}
              {address && (
                <div className="flex items-start gap-2 text-sm">
                  <span className="text-gray-500 ml-[18px] shrink-0">Адрес:</span>
                  <span className="font-medium text-gray-900 text-xs">{address}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Locked sections */}
        <div className="space-y-2">
          <SectionLocked title="Статус организации" />
          <SectionLocked title="Налоги и задолженности" />
          <SectionLocked title="Факторы риска" count={flags.length} />
          {flags.length > 0 && (
            <div className="flex items-start gap-2 text-sm bg-red-50 border border-red-100 rounded-lg px-3 py-2">
              <AlertTriangle size={14} className="text-red-500 shrink-0 mt-0.5" />
              <span className="text-red-700 text-xs">
                Обнаружено <strong>{flags.length}</strong> {flags.length === 1 ? 'фактор риска' : flags.length < 5 ? 'фактора риска' : 'факторов риска'} — подробности в полном отчёте
              </span>
            </div>
          )}
          <SectionLocked title="Судебные дела" />
          <SectionLocked title="Госконтракты и закупки" />
          {hasConnections && <SectionLocked title={`Связи и аффилированность · ${connections!.length} связь`} />}
          {hasSanctions && (
            <div className="border border-red-200 bg-red-50 rounded-lg px-3 py-2 flex items-center gap-2">
              <XCircle size={14} className="text-red-600 shrink-0" />
              <span className="text-xs text-red-700 font-medium">Санкционные списки — требует проверки</span>
              <Lock size={11} className="text-red-400 ml-auto" />
            </div>
          )}
          {positives.length > 0 && <SectionLocked title={`Позитивные факторы · ${positives.length}`} />}
          <SectionLocked title="СМИ и упоминания" />
          <SectionLocked title="Офшоры / ПДЛ / Санкции" />
          <SectionLocked title="История изменений" />
        </div>

        {/* Sources count */}
        <p className="text-xs text-gray-400 text-center">
          Данные из официальных государственных источников ·{' '}
          <span className="font-medium">150+ госисточников</span> ·{' '}
          Обновляются одновременно с госисточниками
        </p>

        {/* Trial CTA — primary */}
        <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-xl p-4">
          <p className="text-sm font-bold text-gray-900 mb-0.5">Тестовый период — 5 рабочих дней бесплатно</p>
          <p className="text-xs text-gray-500 mb-3">Полный доступ ко всем функциям. Подключение за 1 рабочий день.</p>
          <button
            onClick={onOpenFull}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-700 text-white font-bold rounded-lg hover:bg-red-800 transition-colors text-sm"
          >
            Активировать тест на 5 дней
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-xs text-gray-400">или сразу оформить подписку</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>

        <button
          onClick={onOpenFull}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors text-sm"
        >
          <CheckCircle size={14} className="text-green-500" />
          Выбрать тариф подписки
        </button>
      </div>
    </div>
  )
}
