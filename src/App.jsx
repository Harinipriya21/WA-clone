import { useEffect, Suspense, lazy } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Chat from './pages/Chat.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import { useDispatch } from 'react-redux'
import { initFromStorage } from './store/authSlice.js'
import ErrorBoundary from './components/ErrorBoundary.jsx'
const SettingsLayout = lazy(() => import('./pages/Settings/SettingsLayout'))
const ProfilePanel = lazy(() => import('./pages/Settings/ProfilePanel'))
const Personalization = lazy(() => import('./pages/Settings/Personalization'))
const ContactProfile = lazy(() => import('./pages/ContactProfile.jsx'))

function App() {
  const dispatch = useDispatch()
  useEffect(() => {
    dispatch(initFromStorage())
    // Apply theme from localStorage
    const applyTheme = () => {
      const pref = localStorage.getItem('theme') || 'system'
      const el = document.documentElement
      if (pref === 'dark') el.classList.add('dark')
      else if (pref === 'light') el.classList.remove('dark')
      else {
        const isDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
        el.classList.toggle('dark', isDark)
      }
    }
    applyTheme()
    // react to OS changes when in system mode
    const mql = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = () => { if ((localStorage.getItem('theme')||'system')==='system') {
      document.documentElement.classList.toggle('dark', mql.matches)
    }}
    try { mql.addEventListener('change', handler) } catch { mql.addListener(handler) }
    return () => { try { mql.removeEventListener('change', handler) } catch { mql.removeListener(handler) } }
  }, [dispatch])

  return (
    <ErrorBoundary>
      <Suspense fallback={<div className="min-h-screen grid place-items-center text-gray-600 dark:text-gray-300">Loading…</div>}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Chat />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <SettingsLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<ProfilePanel />} />
            <Route path="profile" element={<ProfilePanel />} />
            <Route path="personalization" element={<Personalization />} />
          </Route>
          <Route
            path="/contact/:id"
            element={
              <ProtectedRoute>
                <ContactProfile />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  )
}

export default App
