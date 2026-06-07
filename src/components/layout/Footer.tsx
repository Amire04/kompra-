import { Link } from 'react-router-dom'
import { Phone, Mail, MapPin } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 pt-12 pb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">

          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="bg-red-700 text-white font-bold text-sm px-2 py-1 rounded">1С</div>
              <span className="text-white font-bold text-lg">Первый Бит</span>
            </div>
            <p className="text-sm leading-relaxed">
              Автоматизация бизнеса на 1С. Внедрение, сопровождение и доработка для компаний Казахстана.
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">Услуги</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/uslugi" className="hover:text-white transition-colors">Внедрение 1С</Link></li>
              <li><Link to="/uslugi" className="hover:text-white transition-colors">Сопровождение</Link></li>
              <li><Link to="/uslugi" className="hover:text-white transition-colors">Доработка и интеграции</Link></li>
              <li><Link to="/proverka" className="hover:text-red-400 transition-colors font-medium text-red-500">Проверка контрагентов</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">Продукты</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/produkty" className="hover:text-white transition-colors">1С:Бухгалтерия</Link></li>
              <li><Link to="/produkty" className="hover:text-white transition-colors">1С:Управление торговлей</Link></li>
              <li><Link to="/produkty" className="hover:text-white transition-colors">1С:ERP</Link></li>
              <li><Link to="/produkty" className="hover:text-white transition-colors">1С:ЗУП</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">Контакты</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <Phone size={13} />
                <a href="tel:+77000000000" className="hover:text-white">+7 700 000 00 00</a>
              </li>
              <li className="flex items-center gap-2">
                <Mail size={13} />
                <a href="mailto:info@pervybit.demo" className="hover:text-white">info@pervybit.demo</a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin size={13} className="mt-0.5 shrink-0" />
                <span>г. Алматы, пр. Достык, 1</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <p>© 2024 Первый Бит Казахстан. Все права защищены.</p>
          <p className="text-yellow-600 font-medium">
            ⚡ ДЕМО-КОНЦЕПТ — все данные вымышленные, не является публичной офертой
          </p>
        </div>
      </div>
    </footer>
  )
}
