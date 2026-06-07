import { useNavigate, useSearchParams } from 'react-router-dom'
import { AlertTriangle, FileSearch, TrendingUp, Shield, ChevronRight, CheckCircle, HelpCircle } from 'lucide-react'
import CheckWidget from '../components/widget/CheckWidget'

const RISKS = [
  {
    icon: AlertTriangle,
    color: 'text-red-600 bg-red-50',
    title: 'Налоговые доначисления',
    desc: 'Если ваш поставщик — фиктивная компания или имеет долги перед КГД, налоговая может доначислить НДС и налог на прибыль по всем операциям с ним.',
  },
  {
    icon: TrendingUp,
    color: 'text-orange-600 bg-orange-50',
    title: 'Срыв поставки',
    desc: 'Компания с нулевыми сотрудниками и массовым адресом физически не может выполнить обязательства — вы теряете аванс и время.',
  },
  {
    icon: Shield,
    color: 'text-yellow-600 bg-yellow-50',
    title: 'Потеря денег',
    desc: 'Контрагент на стадии банкротства или в реестре ненадёжных поставщиков не вернёт предоплату и не поставит товар.',
  },
  {
    icon: FileSearch,
    color: 'text-blue-600 bg-blue-50',
    title: 'Репутационный риск',
    desc: 'Работа с однодневкой или компанией под санкциями может навредить репутации вашего бизнеса перед банками и партнёрами.',
  },
]

const STEPS = [
  { n: '1', title: 'Ввели БИН/ИИН', desc: 'Укажите идентификатор компании или ИП — проверка займёт несколько секунд' },
  { n: '2', title: 'Получили K-Score', desc: 'Мгновенный риск-профиль из 150+ государственных источников — налоги, суды, банкротство' },
  { n: '3', title: 'Полный отчёт и мониторинг', desc: 'Оформите подписку — получите детальный анализ и уведомления об изменениях' },
]

const TARIFFS = [
  {
    name: 'Разовая проверка',
    price: '990 ₸',
    period: 'за отчёт',
    features: ['Полный риск-профиль', 'Все флаги и источники', 'Заключение Kompra Copilot'],
    cta: 'Получить отчёт',
    highlight: false,
  },
  {
    name: 'Подписка',
    price: '9 900 ₸',
    period: 'в месяц',
    features: ['Безлимит проверок', 'Мониторинг контрагентов', 'Алерты об изменениях', 'Экспорт отчётов'],
    cta: 'Подключить',
    highlight: true,
  },
]

const FAQ = [
  {
    q: 'Откуда берутся данные?',
    a: 'Kompra агрегирует данные из 150+ государственных источников: КГД МФ РК, база судебных актов, реестр госзакупок, базы банкротств и другие.',
  },
  {
    q: 'Насколько актуальна информация?',
    a: 'Данные обновляются ежедневно. При оформлении мониторинга вы получаете уведомление о любом изменении статуса контрагента.',
  },
  {
    q: 'Подходит ли сервис для ИП?',
    a: 'Да, проверка работает и для ТОО, и для ИП — по БИН или ИИН.',
  },
  {
    q: 'Можно ли проверить иностранную компанию?',
    a: 'Сейчас сервис охватывает юридические лица и ИП, зарегистрированные в Казахстане.',
  },
]

export default function CounterpartyCheck() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const prefillBin = searchParams.get('bin') ?? undefined

  return (
    <div>
      {/* Hero */}
      <section className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-red-700/20 border border-red-600/30 rounded-full px-3 py-1 text-xs text-red-400 mb-5">
              <Shield size={12} />
              Партнёрский сервис · Powered by Kompra
            </div>
            <h1 className="text-4xl font-extrabold mb-4">
              Проверка контрагентов<br />
              <span className="text-red-400">за секунды</span>
            </h1>
            <p className="text-gray-300 text-lg">
              Введите БИН/ИИН — получите бесплатный риск-профиль из 150+ государственных источников прямо сейчас.
            </p>
          </div>
        </div>
      </section>

      {/* Main widget */}
      <section className="py-12 bg-white">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white border border-gray-200 rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <p className="text-sm font-semibold text-gray-700">Бесплатная проверка — результат мгновенно</p>
            </div>
            <CheckWidget onFullReport={bin => navigate(`/otchet/${bin}`)} initialBin={prefillBin} />
          </div>
        </div>
      </section>

      {/* Risks */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Почему важно проверять контрагентов?</h2>
          <p className="text-gray-500 mb-8">Четыре реальных риска, которые несёт работа без проверки</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {RISKS.map(r => (
              <div key={r.title} className="bg-white border border-gray-200 rounded-xl p-5">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${r.color}`}>
                  <r.icon size={18} />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{r.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{r.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">Как это работает</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map(s => (
              <div key={s.n} className="flex gap-4">
                <div className="w-8 h-8 bg-red-700 text-white rounded-full flex items-center justify-center text-sm font-bold shrink-0">
                  {s.n}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">{s.title}</h3>
                  <p className="text-sm text-gray-500">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust block */}
      <section className="py-12 bg-red-50 border-y border-red-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { n: '150+', l: 'госисточников' },
              { n: '9 лет', l: 'на рынке' },
              { n: '800+', l: 'клиентов Kompra' },
              { n: '500K+', l: 'проверок/мес' },
            ].map(s => (
              <div key={s.l}>
                <p className="text-2xl font-extrabold text-red-700">{s.n}</p>
                <p className="text-sm text-gray-600 mt-1">{s.l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tariffs */}
      <section className="py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2 text-center">Тарифы</h2>
          <p className="text-gray-500 text-center mb-8">Подключение через личный кабинет после бесплатной проверки</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {TARIFFS.map(t => (
              <div
                key={t.name}
                className={`p-6 rounded-2xl border-2 ${t.highlight ? 'border-red-700 bg-red-50' : 'border-gray-200 bg-white'}`}
              >
                {t.highlight && (
                  <span className="inline-block bg-red-700 text-white text-xs font-bold px-2.5 py-0.5 rounded-full mb-3">
                    Рекомендуем
                  </span>
                )}
                <h3 className="font-bold text-gray-900 mb-1">{t.name}</h3>
                <div className="mb-4">
                  <span className="text-3xl font-extrabold text-gray-900">{t.price}</span>
                  <span className="text-sm text-gray-500 ml-1">{t.period}</span>
                </div>
                <ul className="space-y-2 mb-5">
                  {t.features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle size={13} className="text-green-500 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => document.querySelector<HTMLInputElement>('input[placeholder*="БИН"]')?.focus()}
                  className={`w-full py-2.5 rounded-lg font-semibold text-sm flex items-center justify-center gap-1 ${
                    t.highlight ? 'bg-red-700 text-white hover:bg-red-800' : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                  } transition-colors`}
                >
                  {t.cta} <ChevronRight size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 flex items-center gap-2">
            <HelpCircle size={22} className="text-red-700" />
            Частые вопросы
          </h2>
          <div className="space-y-4">
            {FAQ.map(f => (
              <div key={f.q} className="bg-white border border-gray-200 rounded-xl p-5">
                <p className="font-semibold text-gray-900 mb-2">{f.q}</p>
                <p className="text-sm text-gray-500 leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-10 text-center border-t border-gray-100">
        <p className="text-sm text-gray-400">
          Сервис предоставляется компанией Kompra ·{' '}
          <strong>Первый Бит</strong> — официальный партнёр ·{' '}
          <span className="text-yellow-600">Демо-концепт, данные вымышленные</span>
        </p>
      </section>
    </div>
  )
}
