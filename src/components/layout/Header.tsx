import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Menu, X, Phone, LogIn, LogOut, User, LayoutDashboard, ChevronDown } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const NAV = [
  { label: 'Услуги', to: '/uslugi' },
  { label: 'Продукты 1С', to: '/produkty' },
  { label: 'Проверка контрагентов', to: '/proverka', highlight: true },
  { label: 'Демо 1С', to: '/1c-demo' },
  { label: 'Кейсы', to: '/kejsy' },
  { label: 'О компании', to: '/o-kompanii' },
  { label: 'Контакты', to: '/kontakty' },
]

export default function Header() {
  const [open, setOpen] = useState(false)
  const [userMenu, setUserMenu] = useState(false)
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  async function handleSignOut() {
    await signOut()
    setUserMenu(false)
    navigate('/')
  }

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="bg-red-700 text-white font-bold text-sm px-2 py-1 rounded">1С</div>
            <span className="font-bold text-gray-900 text-lg leading-tight">
              Первый Бит
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV.map(item => (
              <Link
                key={item.to}
                to={item.to}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  item.highlight
                    ? 'text-red-700 hover:bg-red-50 font-semibold'
                    : location.pathname === item.to
                      ? 'text-red-700 bg-red-50'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="hidden lg:flex items-center gap-3">
            <a href="tel:+77000000000" className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900">
              <Phone size={14} />
              +7 700 000 00 00
            </a>

            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenu(v => !v)}
                  className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-md"
                >
                  <User size={16} />
                  {profile?.company_name ?? user.email?.split('@')[0]}
                  <ChevronDown size={14} />
                </button>
                {userMenu && (
                  <div className="absolute right-0 mt-1 w-52 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-50">
                    {profile?.role === 'partner' ? (
                      <Link
                        to="/partner"
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        onClick={() => setUserMenu(false)}
                      >
                        <LayoutDashboard size={14} />
                        Кабинет партнёра
                      </Link>
                    ) : (
                      <Link
                        to="/kabinet"
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        onClick={() => setUserMenu(false)}
                      >
                        <LayoutDashboard size={14} />
                        Мой кабинет
                      </Link>
                    )}
                    <hr className="my-1 border-gray-100" />
                    <button
                      onClick={handleSignOut}
                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut size={14} />
                      Выйти
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 border border-gray-300 rounded-md"
              >
                <LogIn size={14} />
                Войти
              </Link>
            )}

            <Link
              to="/proverka"
              className="px-4 py-2 bg-red-700 text-white text-sm font-semibold rounded-md hover:bg-red-800 transition-colors"
            >
              Оставить заявку
            </Link>
          </div>

          {/* Mobile burger */}
          <button className="lg:hidden p-2" onClick={() => setOpen(v => !v)}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="lg:hidden border-t border-gray-200 bg-white pb-4">
          <div className="max-w-7xl mx-auto px-4 pt-2 flex flex-col gap-1">
            {NAV.map(item => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={`px-3 py-2 text-sm font-medium rounded-md ${
                  item.highlight ? 'text-red-700 font-semibold' : 'text-gray-700'
                }`}
              >
                {item.label}
              </Link>
            ))}
            <hr className="my-2 border-gray-100" />
            {user ? (
              <>
                <Link to={profile?.role === 'partner' ? '/partner' : '/kabinet'} onClick={() => setOpen(false)} className="px-3 py-2 text-sm text-gray-700">
                  Мой кабинет
                </Link>
                <button onClick={() => { handleSignOut(); setOpen(false) }} className="text-left px-3 py-2 text-sm text-red-600">
                  Выйти
                </button>
              </>
            ) : (
              <Link to="/login" onClick={() => setOpen(false)} className="px-3 py-2 text-sm font-medium text-red-700">
                Войти
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
