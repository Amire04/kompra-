import { Link, useNavigate } from 'react-router-dom'
import {
  Settings, Headphones, Code2, RefreshCw, GraduationCap, Cloud,
  BookOpen, ShoppingCart, BarChart3, Users, FileText, MessageSquare,
  Shield, ArrowRight, CheckCircle, Star,
} from 'lucide-react'
import CheckWidget from '../components/widget/CheckWidget'

const SERVICES = [
  { icon: Settings, title: 'Внедрение 1С', desc: 'Настройка и запуск 1С под ваши бизнес-процессы с нуля' },
  { icon: Headphones, title: 'Сопровождение и поддержка', desc: 'Техническая поддержка 8×5 и 24×7 для ваших пользователей' },
  { icon: Code2, title: 'Доработка и интеграции', desc: 'Нестандартные конфигурации, API-интеграции, EDI, банки' },
  { icon: RefreshCw, title: 'Перенос на 1С', desc: 'Миграция данных из любых систем без потери информации' },
  { icon: GraduationCap, title: 'Обучение пользователей', desc: 'Очные и онлайн-курсы для бухгалтеров и менеджеров' },
  { icon: Cloud, title: 'Облачная 1С', desc: 'Аренда 1С в облаке — без инфраструктуры и сисадминов' },
]

const PRODUCTS = [
  { icon: BookOpen, title: '1С:Бухгалтерия для Казахстана', desc: 'Регламентированный учёт по законодательству РК' },
  { icon: ShoppingCart, title: '1С:Управление торговлей', desc: 'Склад, закупки, продажи и CRM в одной системе' },
  { icon: BarChart3, title: '1С:ERP', desc: 'Комплексное управление производством и ресурсами' },
  { icon: Users, title: '1С:ЗУП', desc: 'Зарплата, кадровый учёт и HR-аналитика' },
  { icon: FileText, title: '1С:Документооборот', desc: 'Электронный документооборот и согласования' },
  { icon: MessageSquare, title: 'CRM / Bitrix24', desc: 'Управление продажами и коммуникациями с клиентами' },
]

const CASES = [
  {
    company: 'Производственный холдинг',
    result: 'Автоматизация 1С:ERP на 3 юрлица за 4 месяца — экономия 40% рабочего времени бухгалтерии',
    industry: 'Производство',
  },
  {
    company: 'Торговая сеть (60 магазинов)',
    result: 'Внедрение 1С:УТ + интеграция с кассами и сайтом — остатки в реальном времени',
    industry: 'Ритейл',
  },
  {
    company: 'Строительная компания',
    result: 'Проверка 200+ поставщиков через Kompra — выявлено 12 контрагентов с налоговыми долгами',
    industry: 'Строительство',
  },
]

const STATS = [
  { value: '3 000+', label: 'клиентов автоматизировано' },
  { value: '20 лет', label: 'на рынке Казахстана' },
  { value: '150+', label: 'специалистов 1С' },
]

export default function Home() {
  const navigate = useNavigate()

  function handleFullReport(bin: string) {
    navigate(`/otchet/${bin}`)
  }

  return (
    <div>
      {/* Hero */}
      <section className="bg-gray-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-red-700/20 border border-red-700/30 rounded-full px-3 py-1 text-sm text-red-400 mb-6">
              <span className="w-1.5 h-1.5 bg-red-400 rounded-full animate-pulse" />
              Официальный партнёр 1С в Казахстане
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight mb-6">
              Автоматизируем бизнес на 1С —<br />
              <span className="text-red-400">внедрение, сопровождение, доработка</span>
            </h1>
            <p className="text-lg text-gray-300 mb-8">
              Более 3000 компаний Казахстана доверяют нам автоматизацию бизнеса. 20 лет опыта, 150+ сертифицированных специалистов.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/kontakty"
                className="px-6 py-3 bg-red-700 text-white font-semibold rounded-lg hover:bg-red-800 transition-colors"
              >
                Получить консультацию
              </Link>
              <a
                href="#kompra-widget"
                className="px-6 py-3 bg-white/10 border border-white/20 text-white font-semibold rounded-lg hover:bg-white/20 transition-colors flex items-center gap-2"
              >
                <Shield size={16} />
                Проверить контрагента бесплатно
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-3 divide-x divide-gray-100">
            {STATS.map(s => (
              <div key={s.label} className="py-8 px-6 text-center">
                <p className="text-3xl font-extrabold text-red-700">{s.value}</p>
                <p className="text-sm text-gray-500 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Наши услуги</h2>
            <p className="text-gray-500">Полный цикл автоматизации бизнеса на платформе 1С</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {SERVICES.map(s => (
              <Link
                key={s.title}
                to="/uslugi"
                className="group p-6 border border-gray-200 rounded-xl hover:border-red-200 hover:shadow-md transition-all"
              >
                <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center mb-4 group-hover:bg-red-100 transition-colors">
                  <s.icon size={20} className="text-red-700" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{s.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{s.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Products */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Продукты 1С</h2>
            <p className="text-gray-500">Лицензии и настройка всей линейки 1С для Казахстана</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {PRODUCTS.map(p => (
              <Link
                key={p.title}
                to="/produkty"
                className="group p-6 bg-white border border-gray-200 rounded-xl hover:border-gray-300 hover:shadow-md transition-all"
              >
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-gray-200 transition-colors">
                  <p.icon size={20} className="text-gray-700" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{p.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{p.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ★ Kompra promo block */}
      <section id="kompra-widget" className="py-16 bg-gradient-to-br from-gray-900 via-red-950 to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left: pitch */}
            <div className="text-white">
              <div className="inline-flex items-center gap-2 bg-red-700/30 border border-red-600/40 rounded-full px-3 py-1 text-xs text-red-300 mb-5">
                <Shield size={12} />
                Партнёрский сервис · Powered by Kompra
              </div>
              <h2 className="text-3xl font-extrabold mb-4">
                Проверяйте контрагентов,<br />
                <span className="text-red-400">не выходя из 1С</span>
              </h2>
              <p className="text-gray-300 mb-6 leading-relaxed">
                Ненадёжный поставщик — это налоговые доначисления, срыв поставки и потеря денег.
                Kompra проверяет контрагента по 150+ государственным источникам за секунды.
              </p>
              <ul className="space-y-3 mb-6">
                {[
                  'Налоговая задолженность и реестры КГД',
                  'Активные суды и банкротство',
                  'Признаки однодневки и скрытые аффилиации',
                  'Мониторинг изменений в реальном времени',
                ].map(item => (
                  <li key={item} className="flex items-start gap-2 text-sm text-gray-300">
                    <CheckCircle size={15} className="text-red-400 mt-0.5 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                to="/proverka"
                className="inline-flex items-center gap-2 text-sm text-red-300 hover:text-red-200 font-medium"
              >
                Подробнее о сервисе
                <ArrowRight size={14} />
              </Link>
            </div>

            {/* Right: live widget */}
            <div className="bg-white rounded-2xl p-6 shadow-2xl">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                <p className="text-sm font-semibold text-gray-700">Бесплатная проверка контрагента</p>
              </div>
              <CheckWidget onFullReport={handleFullReport} compact />
            </div>
          </div>
        </div>
      </section>

      {/* Cases */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Кейсы клиентов</h2>
            <p className="text-gray-500">Реальные результаты автоматизации</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CASES.map(c => (
              <div key={c.company} className="bg-white border border-gray-200 rounded-xl p-6">
                <div className="flex items-center gap-2 mb-3">
                  <Star size={14} className="text-yellow-400 fill-yellow-400" />
                  <span className="text-xs font-medium text-gray-500">{c.industry}</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{c.company}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{c.result}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link to="/kejsy" className="inline-flex items-center gap-2 text-red-700 font-medium hover:text-red-800">
              Смотреть все кейсы <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* Contact form */}
      <section className="py-16">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Оставить заявку</h2>
          <p className="text-gray-500 mb-8">Свяжемся в течение часа в рабочее время</p>
          <div className="bg-white border border-gray-200 rounded-2xl p-8 text-left shadow-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Имя</label>
                <input type="text" placeholder="Асель Иванова" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-600" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Телефон</label>
                <input type="tel" placeholder="+7 700 000 00 00" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-600" />
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Что интересует?</label>
              <select className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-600 bg-white">
                <option>Внедрение 1С</option>
                <option>Сопровождение</option>
                <option>Проверка контрагентов (Kompra)</option>
                <option>Другое</option>
              </select>
            </div>
            <button className="w-full py-3 bg-red-700 text-white font-semibold rounded-lg hover:bg-red-800 transition-colors">
              Отправить заявку
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
