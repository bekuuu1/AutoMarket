import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import { useThemeStore } from './store/themeStore'
import { useEffect } from 'react'
import Navbar from './components/layout/Navbar'
import HomePage from './pages/HomePage'
import SearchPage from './pages/SearchPage'
import ListingPage from './pages/ListingPage'
import CreateListingPage from './pages/CreateListingPage'
import EditListingPage from './pages/EditListingPage'
import InboxPage from './pages/InboxPage'
import ProfilePage from './pages/ProfilePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import MyListingsPage from './pages/MyListingsPage'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const user = useAuthStore(s => s.user)
  return user ? <>{children}</> : <Navigate to="/login" replace />
}

export default function App() {
  const { isDark } = useThemeStore()

  useEffect(() => {
    const html = document.documentElement
    if (isDark) {
      html.classList.add('dark')
      html.classList.remove('light')
    } else {
      html.classList.remove('dark')
      html.classList.add('light')
    }
  }, [isDark])

  return (
    <div className="min-h-screen transition-colors duration-300">
      <Navbar />
      <Routes>
        <Route path="/"                       element={<HomePage />} />
        <Route path="/search"                 element={<SearchPage />} />
        <Route path="/listing/:slug"          element={<ListingPage />} />
        <Route path="/listing/:slug/edit/:id" element={<ProtectedRoute><EditListingPage /></ProtectedRoute>} />
        <Route path="/login"                  element={<LoginPage />} />
        <Route path="/register"               element={<RegisterPage />} />
        <Route path="/sell"                   element={<ProtectedRoute><CreateListingPage /></ProtectedRoute>} />
        <Route path="/inbox"                  element={<ProtectedRoute><InboxPage /></ProtectedRoute>} />
        <Route path="/profile/:id"            element={<ProfilePage />} />
        <Route path="/my-listings"            element={<ProtectedRoute><MyListingsPage /></ProtectedRoute>} />
      </Routes>
    </div>
  )
}