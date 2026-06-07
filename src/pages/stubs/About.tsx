export default function About() {
  return (
    <div>
      <div className="bg-gray-900 text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-extrabold mb-3">О компании</h1>
          <p className="text-gray-300 text-lg">20 лет автоматизации бизнеса на платформе 1С</p>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="prose prose-gray max-w-none">
          <p className="text-lg text-gray-700 leading-relaxed mb-6">
            Первый Бит Казахстан — один из ведущих франчайзи-партнёров 1С в стране. С 2004 года мы помогаем компаниям автоматизировать бизнес: от небольших торговых точек до производственных холдингов.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 my-10">
            {[
              { n: '2004', l: 'год основания' },
              { n: '3 000+', l: 'проектов внедрения' },
              { n: '150+', l: 'сертифицированных специалистов' },
              { n: '4', l: 'офиса в Казахстане' },
            ].map(s => (
              <div key={s.l} className="text-center p-4 bg-gray-50 rounded-xl">
                <p className="text-2xl font-extrabold text-red-700">{s.n}</p>
                <p className="text-sm text-gray-500 mt-1">{s.l}</p>
              </div>
            ))}
          </div>
          <p className="text-gray-600 leading-relaxed mb-4">
            Мы работаем со всеми сегментами бизнеса: торговля, производство, строительство, агропром, медицина и сфера услуг. Наши специалисты имеют сертификаты 1С и регулярно проходят обучение.
          </p>
          <p className="text-gray-600 leading-relaxed">
            В 2024 году мы стали официальным партнёром Kompra — казахстанского сервиса проверки контрагентов. Это позволяет нашим клиентам прямо в интерфейсе 1С проверять надёжность поставщиков и покупателей по 150+ государственным источникам.
          </p>
        </div>
      </div>
    </div>
  )
}
