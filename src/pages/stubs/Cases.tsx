const CASES = [
  { company: 'Алматинский производственный холдинг', industry: 'Производство', product: '1С:ERP', result: 'Автоматизация 3 юридических лиц. Единая база учёта, консолидированная отчётность. Сокращение времени закрытия периода с 15 до 3 дней.', year: '2024' },
  { company: 'Торговая сеть (60 магазинов)', industry: 'Ритейл', product: '1С:УТ + Розница', result: 'Интеграция с кассовым оборудованием, онлайн-витриной и EDI поставщиков. Остатки в реальном времени по всей сети.', year: '2024' },
  { company: 'Строительная группа компаний', industry: 'Строительство', product: '1С:ЗУП + Kompra', result: 'Автоматизация кадрового учёта 800 сотрудников. Интеграция с Kompra — проверено 200+ субподрядчиков, 12 исключены по итогам.', year: '2025' },
  { company: 'Агропромышленный холдинг', industry: 'АПК', product: '1С:ERP', result: 'Внедрение в 5 подразделениях. Учёт сельхоздеятельности, управление техникой, складские операции.', year: '2023' },
  { company: 'Логистическая компания', industry: 'Логистика', product: '1С:УТ + интеграции', result: 'Автоматическое формирование накладных, интеграция с 3PL-операторами и государственным порталом ЭСФ.', year: '2024' },
  { company: 'Медицинский центр', industry: 'Здравоохранение', product: '1С:Бухгалтерия', result: 'Переход с самописной системы на 1С за 6 недель. Полная история данных сохранена, 4 года назад.', year: '2025' },
]

export default function Cases() {
  return (
    <div>
      <div className="bg-gray-900 text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-extrabold mb-3">Кейсы клиентов</h1>
          <p className="text-gray-300 text-lg">Реальные результаты автоматизации бизнеса на 1С</p>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CASES.map(c => (
            <div key={c.company} className="bg-white border border-gray-200 rounded-xl p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded">{c.industry}</span>
                <span className="text-xs text-gray-400">{c.year}</span>
              </div>
              <h2 className="font-bold text-gray-900 mb-1">{c.company}</h2>
              <p className="text-xs text-red-700 font-semibold mb-3">{c.product}</p>
              <p className="text-sm text-gray-500 leading-relaxed">{c.result}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
