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
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-4">
        <Link to="/" className="text-lg font-semibold tracking-tight">
          Auto<span className="text-blue-600">Market</span>
        </Link>

        <div className="flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search make, model..."
            className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
              <Link
                to="/inbox"
                className="text-sm text-gray-600 hover:text-gray-900 px-3 py-1.5"
              >
                Inbox
              </Link>
              <Link
                to={`/profile/${user.id}`}
                className="text-sm text-gray-600 hover:text-gray-900 px-3 py-1.5"
              >
                {user.full_name.split(' ')[0]}
              </Link>
              <button
                onClick={handleLogout}
                className="text-sm text-gray-500 hover:text-gray-800 px-3 py-1.5"
              >
                Log out
              </button>
              <Link
                to="/sell"
                className="text-sm bg-blue-600 text-white px-4 py-1.5 rounded-lg hover:bg-blue-700"
              >
                + Sell a car
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm text-gray-600 hover:text-gray-900 px-3 py-1.5 border border-gray-200 rounded-lg"
              >
                Sign in
              </Link>
              <Link
                to="/sell"
                className="text-sm bg-blue-600 text-white px-4 py-1.5 rounded-lg hover:bg-blue-700"
              >
                + Sell a car
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}