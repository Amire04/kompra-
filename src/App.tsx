import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import Home from './pages/Home'
import CounterpartyCheck from './pages/CounterpartyCheck'
import Login from './pages/Login'
import FullReport from './pages/FullReport'
import CustomerDashboard from './pages/dashboard/CustomerDashboard'
import PartnerDashboard from './pages/dashboard/PartnerDashboard'
import Services from './pages/stubs/Services'
import Products from './pages/stubs/Products'
import Cases from './pages/stubs/Cases'
import About from './pages/stubs/About'
import Contacts from './pages/stubs/Contacts'
import OneCTrigger from './pages/OneCTrigger'

function RequireAuth({ children }: { children: JSX.Element }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Загрузка…</div>
  if (!user) return <Navigate to="/login" replace />
  return children
}

function RequirePartner({ children }: { children: JSX.Element }) {
  const { user, profile, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Загрузка…</div>
  if (!user) return <Navigate to="/login" replace />
  if (profile && profile.role !== 'partner') return <Navigate to="/kabinet" replace />
  return children
}

function AppRoutes() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/proverka" element={<CounterpartyCheck />} />
          <Route path="/uslugi" element={<Services />} />
          <Route path="/produkty" element={<Products />} />
          <Route path="/kejsy" element={<Cases />} />
          <Route path="/o-kompanii" element={<About />} />
          <Route path="/kontakty" element={<Contacts />} />
          <Route path="/login" element={<Login />} />
          <Route path="/otchet/:bin" element={
            <RequireAuth><FullReport /></RequireAuth>
          } />
          <Route path="/kabinet" element={
            <RequireAuth><CustomerDashboard /></RequireAuth>
          } />
          <Route path="/partner" element={
            <RequirePartner><PartnerDashboard /></RequirePartner>
          } />
          <Route path="/1c-demo" element={<OneCTrigger />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
