import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import toast from 'react-hot-toast'

export default function Navbar() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    toast.success('Logged out')
    navigate('/')
  }

  return (
    <nav className="bg-gray-950/80 backdrop-blur-md border-b border-white/10 sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center gap-4">
        <Link to="/" className="text-lg font-bold tracking-tight text-white">
          Auto<span className="text-blue-400">Market</span>
        </Link>

        <div className="flex-1 max-w-md">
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

        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <>
              <Link to="/inbox" className="text-sm text-gray-400 hover:text-white px-3 py-1.5 transition-colors">
                Inbox
              </Link>
              <Link to={`/profile/${user.id}`} className="text-sm text-gray-400 hover:text-white px-3 py-1.5 transition-colors">
                {user.full_name.split(' ')[0]}
              </Link>
              <button onClick={handleLogout} className="text-sm text-gray-500 hover:text-gray-300 px-3 py-1.5 transition-colors">
                Log out
              </button>
              <Link to="/sell" className="text-sm bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded-lg transition-colors font-medium">
                + Sell
              </Link>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm text-gray-400 hover:text-white px-3 py-1.5 border border-white/10 rounded-lg transition-colors">
                Sign in
              </Link>
              <Link to="/sell" className="text-sm bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded-lg transition-colors font-medium">
                + Sell
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}