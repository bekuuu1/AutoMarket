import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import api from '../services/api'
import { listingsService } from '../services/listings'
import CarCard from '../components/common/CarCard'
import Spinner from '../components/common/Spinner'
import { useAuthStore } from '../store/authStore'

export default function ProfilePage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const currentUser = useAuthStore(s => s.user)
  const isOwnProfile = currentUser?.id === id

  const { data: user, isLoading: loadingUser } = useQuery({
    queryKey: ['user', id],
    queryFn: () => api.get(`/users/${id}`).then(r => r.data),
    enabled: !!id,
  })

  const { data: listings, isLoading: loadingListings } = useQuery({
    queryKey: ['listings', 'user', id],
    queryFn: () => listingsService.search({ seller_id: id, limit: 20 }),
    enabled: !!id,
  })

  if (loadingUser) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <Spinner size="lg" />
    </div>
  )
  if (!user) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center text-gray-500">
      User not found
    </div>
  )

  const joinYear = new Date(user.created_at).getFullYear()
  const initials = user.full_name?.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
  const totalViews = listings?.reduce((sum: number, l: any) => sum + (l.views || 0), 0) ?? 0

  return (
  <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-white transition-colors duration-300">

      {/* Banner */}
      <div className="relative h-52 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900 via-purple-900 to-blue-900" />
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }} />
        <div className="absolute top-8 left-1/3 w-64 h-64 bg-blue-500 rounded-full opacity-10 blur-3xl" />
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-gray-950 to-transparent" />
      </div>

      <div className="max-w-5xl mx-auto px-4">

        {/* Profile header */}
        <div className="relative -mt-16 mb-8 flex items-end justify-between">
          <div className="flex items-end gap-5">
            <div className="w-28 h-28 rounded-2xl border-4 border-gray-950 bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white text-3xl font-bold shadow-2xl flex-shrink-0">
              {user.avatar_url ? (
                <img src={user.avatar_url} alt={user.full_name} className="w-full h-full object-cover rounded-xl" />
              ) : initials}
            </div>
            <div className="mb-2">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-white">{user.full_name}</h1>
                {user.is_verified && (
                  <span className="bg-blue-500/20 border border-blue-500/30 text-blue-400 text-xs font-medium px-2 py-0.5 rounded-full">
                    ✓ Verified
                  </span>
                )}
              </div>
              <p className="text-gray-500 text-sm mt-0.5">Member since {joinYear}</p>
            </div>
          </div>

          <div className="mb-2">
            {isOwnProfile ? (
              <button
                onClick={() => navigate('/sell')}
                className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded-xl text-sm font-medium transition-colors"
              >
                + List a car
              </button>
            ) : (
              <button
                onClick={() => navigate('/inbox')}
                className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded-xl text-sm font-medium transition-colors"
              >
                💬 Message
              </button>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-10">
          {[
            { value: listings?.length ?? 0, label: 'Active listings' },
            { value: totalViews, label: 'Total views' },
            { value: joinYear, label: 'Member since' },
          ].map(s => (
            <div key={s.label} className="bg-white/5 border border-white/10 rounded-2xl p-5 text-center">
              <p className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                {s.value}
              </p>
              <p className="text-sm text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Contact */}
        {(user.phone || user.email) && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 mb-8">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Contact</h2>
            <div className="flex gap-6">
              {user.email && (
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <span>✉️</span> {user.email}
                </div>
              )}
              {user.phone && (
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <span>📞</span> {user.phone}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Listings */}
        <div className="mb-16">
          {(Array.isArray(listings) ? listings : [])?.map((l: any) => <CarCard key={l.id} listing={l} dark />)}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-white">
              {isOwnProfile ? 'My listings' : `${user.full_name.split(' ')[0]}'s listings`}
            </h2>
            {isOwnProfile && (
              <button onClick={() => navigate('/sell')} className="text-sm text-blue-400 hover:text-blue-300 transition-colors">
                + Add new
              </button>
            )}
          </div>

          {loadingListings ? (
            <div className="flex justify-center py-10"><Spinner /></div>
          ) : listings?.length === 0 ? (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-16 text-center">
              <p className="text-5xl mb-4">🚗</p>
              <p className="font-medium text-gray-400">No listings yet</p>
              {isOwnProfile && (
                <button onClick={() => navigate('/sell')}
                  className="mt-5 bg-blue-600 hover:bg-blue-500 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition-colors">
                  List your first car
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {listings?.map((l: any) => <CarCard key={l.id} listing={l} dark />)}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}