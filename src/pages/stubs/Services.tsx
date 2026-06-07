import { Settings, Headphones, Code2, RefreshCw, GraduationCap, Cloud, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

const SERVICES = [
  { icon: Settings, title: 'Внедрение 1С', desc: 'Полный цикл внедрения — от анализа бизнес-процессов до ввода системы в эксплуатацию. Работаем с 1С:Бухгалтерия, УТ, ERP, ЗУП и другими конфигурациями.', price: 'от 250 000 ₸' },
  { icon: Headphones, title: 'Сопровождение и поддержка', desc: 'Техническая поддержка пользователей 8×5 и 24×7. Обновление релизов, консультации, исправление ошибок в течение рабочего дня.', price: 'от 50 000 ₸/мес' },
  { icon: Code2, title: 'Доработка и интеграции', desc: 'Нестандартные конфигурации, интеграция с банками, ERP, CRM, маркетплейсами и государственными сервисами через API.', price: 'по договорённости' },
  { icon: RefreshCw, title: 'Перенос на 1С', desc: 'Миграция данных из Excel, SAP, Oracle, программ собственной разработки. Сохраняем полную историю операций.', price: 'от 150 000 ₸' },
  { icon: GraduationCap, title: 'Обучение пользователей', desc: 'Очные курсы в нашем учебном центре и выездное обучение. Программы для бухгалтеров, кладовщиков, менеджеров по продажам.', price: 'от 30 000 ₸' },
  { icon: Cloud, title: 'Облачная 1С', desc: 'Аренда 1С в облаке — работайте из любого места без инфраструктуры и системных администраторов. SLA 99,9%.', price: 'от 15 000 ₸/мес' },
]

export default function Services() {
  return (
    <div>
      <div className="bg-gray-900 text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-extrabold mb-3">Услуги по автоматизации 1С</h1>
          <p className="text-gray-300 text-lg">Полный спектр услуг для внедрения и поддержки 1С в Казахстане</p>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map(s => (
            <div key={s.title} className="border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
              <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center mb-4">
                <s.icon size={20} className="text-red-700" />
              </div>
              <h2 className="font-bold text-gray-900 mb-2">{s.title}</h2>
              <p className="text-sm text-gray-500 mb-4 leading-relaxed">{s.desc}</p>
              <p className="text-sm font-semibold text-red-700">{s.price}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link to="/kontakty" className="inline-flex items-center gap-2 px-6 py-3 bg-red-700 text-white font-semibold rounded-lg hover:bg-red-800 transition-colors">
            Оставить заявку <ChevronRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  )
}
