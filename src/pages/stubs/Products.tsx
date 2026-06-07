import { BookOpen, ShoppingCart, BarChart3, Users, FileText, MessageSquare } from 'lucide-react'

const PRODUCTS = [
  { icon: BookOpen, title: '1С:Бухгалтерия для Казахстана', desc: 'Полный регламентированный учёт по законодательству РК. Налоговый учёт, НДС, ФНО, формы для КГД.', badge: 'Популярный' },
  { icon: ShoppingCart, title: '1С:Управление торговлей', desc: 'Управление продажами, закупками, складом и взаиморасчётами. CRM для торговых компаний.', badge: '' },
  { icon: BarChart3, title: '1С:ERP Управление предприятием', desc: 'Комплексное управление производством: планирование, учёт, финансы, логистика в единой системе.', badge: 'Enterprise' },
  { icon: Users, title: '1С:ЗУП для Казахстана', desc: 'Кадровый учёт, расчёт зарплаты, пенсионные отчисления, интеграция с порталами ЕНПФ и МЗСР РК.', badge: '' },
  { icon: FileText, title: '1С:Документооборот', desc: 'Управление документами, согласования, поручения, контроль исполнения — полный ЭДО внутри компании.', badge: '' },
  { icon: MessageSquare, title: 'Bitrix24', desc: 'CRM, задачи, проекты, чаты и видеозвонки. Интеграция с 1С для синхронизации клиентов и счетов.', badge: '' },
]

export default function Products() {
  return (
    <div>
      <div className="bg-gray-900 text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-extrabold mb-3">Продукты 1С</h1>
          <p className="text-gray-300 text-lg">Лицензирование и внедрение всей линейки 1С для бизнеса Казахстана</p>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PRODUCTS.map(p => (
            <div key={p.title} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow relative">
              {p.badge && (
                <span className="absolute top-4 right-4 bg-red-700 text-white text-xs font-bold px-2 py-0.5 rounded-full">{p.badge}</span>
              )}
              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mb-4">
                <p.icon size={20} className="text-gray-700" />
              </div>
              <h2 className="font-bold text-gray-900 mb-2">{p.title}</h2>
              <p className="text-sm text-gray-500 leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
