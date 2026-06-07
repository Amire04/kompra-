import { Phone, Mail, MapPin, Clock } from 'lucide-react'

const OFFICES = [
  { city: 'Алматы (главный офис)', address: 'пр. Достык, 1, бизнес-центр «Нурлы тау», этаж 12', phone: '+7 727 000 00 00' },
  { city: 'Нур-Султан', address: 'пр. Мангілік Ел, 8, ЖК «Expo», блок С2', phone: '+7 717 000 00 00' },
  { city: 'Шымкент', address: 'пр. Тауке Хана, 38, офис 305', phone: '+7 725 000 00 00' },
]

export default function Contacts() {
  return (
    <div>
      <div className="bg-gray-900 text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-extrabold mb-3">Контакты</h1>
          <p className="text-gray-300">Офисы в 3 городах Казахстана</p>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {OFFICES.map(o => (
            <div key={o.city} className="bg-white border border-gray-200 rounded-xl p-5">
              <h2 className="font-bold text-gray-900 mb-3">{o.city}</h2>
              <div className="space-y-2 text-sm text-gray-500">
                <div className="flex items-start gap-2">
                  <MapPin size={14} className="shrink-0 mt-0.5" />
                  {o.address}
                </div>
                <div className="flex items-center gap-2">
                  <Phone size={14} />
                  <a href={`tel:${o.phone.replace(/\s/g, '')}`} className="hover:text-gray-900">{o.phone}</a>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 bg-red-50 rounded-lg flex items-center justify-center shrink-0">
              <Clock size={16} className="text-red-700" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Часы работы</p>
              <p className="text-sm text-gray-500">Пн–Пт: 9:00–18:00<br />Техподдержка 24/7</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 bg-red-50 rounded-lg flex items-center justify-center shrink-0">
              <Mail size={16} className="text-red-700" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Email</p>
              <a href="mailto:info@pervybit.demo" className="text-sm text-red-700 hover:underline">info@pervybit.demo</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
