import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuthStore } from '../../store/authStore'
import toast from 'react-hot-toast'
import { useQuery } from '@tanstack/react-query'
import api from '../../services/api'
import { useThemeStore } from '../../store/themeStore'

export default function Navbar() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const { isDark, toggle } = useThemeStore()
  const [query, setQuery] = useState('')
  const { data: messages } = useQuery({
  queryKey: ['messages'],
  queryFn: () => api.get('/messages').then(r => r.data),
  refetchInterval: 10000,
    enabled: !!user,
  })

  const unreadCount = messages?.filter((m: any) =>
    m.receiver_id === user?.id && !m.is_read
  ).length ?? 0

  function handleLogout() {
    logout()
    toast.success('Logged out')
    navigate('/')
    setMenuOpen(false)
  }

  function handleSearch() {
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query)}`)
      setSearchOpen(false)
      setQuery('')
    }
  }

  return (
    <>
    <nav className="bg-white/80 dark:bg-gray-950/90 backdrop-blur-md border-b border-gray-200 dark:border-white/10 sticky top-0 z-50 transition-colors duration-300">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center gap-3">

          {/* Logo */}
          <Link to="/" className="text-lg font-bold tracking-tight text-white flex-shrink-0">
            Auto<span className="text-blue-400">Market</span>
          </Link>

          {/* Desktop search */}
          <div className="flex-1 max-w-md hidden md:block">
            <input
              type="text"
              placeholder="Search make, model..."
              className="w-full px-3 py-1.5 text-sm bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  const val = (e.target as HTMLInputElement).value
                  navigate(`/search?q=${encodeURIComponent(val)}`)
                }
              }}
            />
          </div>

          {/* Mobile search button */}
          <button
            onClick={() => setSearchOpen(s => !s)}
            className="md:hidden text-gray-400 hover:text-white p-2"
          >
            🔍
          </button>

          {/* Desktop nav */}
          <div className="ml-auto hidden md:flex items-center gap-2">
            {user ? (
              <>
                {/* Desktop inbox link */}
                <Link to="/inbox" className="relative text-sm text-gray-400 hover:text-white px-3 py-1.5 transition-colors">
                  Inbox
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </Link>
                <Link to="/my-listings" className="text-sm text-gray-400 hover:text-white px-3 py-1.5 transition-colors">
                  My listings
                </Link>
                <Link to={`/profile/${user.id}`} className="text-sm text-gray-400 hover:text-white px-3 py-1.5 transition-colors">
                  {user.full_name.split(' ')[0]}
                </Link>
                <button onClick={handleLogout} className="text-sm text-gray-500 hover:text-gray-300 px-3 py-1.5 transition-colors">Log out</button>
                <Link to="/sell" className="text-sm bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded-lg transition-colors font-medium">+ Sell</Link>
              {/* Theme toggle — desktop */}
                <button
                  onClick={toggle}
                  className="text-gray-400 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-all"
                  title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                >
                  {isDark ? '☀️' : '🌙'}
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm text-gray-400 hover:text-white px-3 py-1.5 border border-white/10 rounded-lg transition-colors">Sign in</Link>
                <Link to="/sell" className="text-sm bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded-lg transition-colors font-medium">+ Sell</Link>
                {/* Theme toggle — desktop */}
                <button
                  onClick={toggle}
                  className="text-gray-400 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-all"
                  title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                >
                  {isDark ? '☀️' : '🌙'}
                </button>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen(s => !s)}
            className="md:hidden ml-auto text-gray-400 hover:text-white p-2"
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>

        {/* Mobile search bar */}
        {searchOpen && (
        <div className="md:hidden px-4 pb-3 flex gap-2 bg-white dark:bg-transparent">            <input 
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              placeholder="Search make, model..."
              autoFocus
className="flex-1 px-3 py-2 bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white text-sm placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-blue-500/50"            />
            <button onClick={handleSearch} className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm">Go</button>
          </div>
        )}
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-white/95 dark:bg-gray-950/95 backdrop-blur-md pt-14 transition-colors duration-300">            <div className="px-6 py-8 flex flex-col gap-4">
            {user ? (
              <>
                <div className="pb-4 border-b border-white/10">
                  <p className="text-white font-semibold text-lg">{user.full_name}</p>
                  <p className="text-gray-500 text-sm">{user.email}</p>
                </div>
                <Link to="/" onClick={() => setMenuOpen(false)} className="text-gray-300 hover:text-white text-lg py-2 transition-colors">🏠 Home</Link>
                <Link to="/search" onClick={() => setMenuOpen(false)} className="text-gray-300 hover:text-white text-lg py-2 transition-colors">🔍 Browse cars</Link>
                <Link to="/inbox" onClick={() => setMenuOpen(false)} className="relative flex items-center gap-2 text-gray-300 hover:text-white text-lg py-2 transition-colors">
                  💬 Inbox
                  {unreadCount > 0 && (
                    <span className="bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">
                      {unreadCount}
                    </span>
                  )}
                </Link>
                <Link to="/my-listings" className="text-sm text-gray-400 hover:text-white px-3 py-1.5 transition-colors">
                  My listings
                </Link>
                <Link to={`/profile/${user.id}`} onClick={() => setMenuOpen(false)} className="text-gray-300 hover:text-white text-lg py-2 transition-colors">👤 Profile</Link>
                <Link to="/sell" onClick={() => setMenuOpen(false)} className="bg-blue-600 text-white text-center py-3 rounded-xl font-medium mt-2">+ List a car</Link>
                <button onClick={handleLogout} className="text-gray-500 hover:text-red-400 text-sm mt-4 transition-colors">Log out</button>
                  <button
                  onClick={toggle}
                  className="flex items-center gap-3 text-gray-300 hover:text-white text-lg py-2 transition-colors"
                >
                  {isDark ? '☀️ Light mode' : '🌙 Dark mode'}
                </button>
              </>
            ) : (
              <>
                <Link to="/" onClick={() => setMenuOpen(false)} className="text-gray-300 hover:text-white text-lg py-2 transition-colors">🏠 Home</Link>
                <Link to="/search" onClick={() => setMenuOpen(false)} className="text-gray-300 hover:text-white text-lg py-2 transition-colors">🔍 Browse cars</Link>
                <div className="flex flex-col gap-3 mt-4">
                  <Link to="/login" onClick={() => setMenuOpen(false)} className="border border-white/20 text-white text-center py-3 rounded-xl font-medium">Sign in</Link>
                  <Link to="/sell" onClick={() => setMenuOpen(false)} className="bg-blue-600 text-white text-center py-3 rounded-xl font-medium">+ Sell a car</Link>
                </div>
                <button
                    onClick={toggle}
                    className="flex items-center gap-3 text-gray-300 hover:text-white text-lg py-2 transition-colors"
                  >
                    {isDark ? '☀️ Light mode' : '🌙 Dark mode'}
                  </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}