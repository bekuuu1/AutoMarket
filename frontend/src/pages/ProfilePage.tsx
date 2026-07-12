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
    <div className="flex justify-center py-32"><Spinner size="lg" /></div>
  )
  if (!user) return (
    <div className="text-center py-32 text-gray-400">User not found</div>
  )

  const joinYear = new Date(user.created_at).getFullYear()
  const initials = user.full_name?.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Hero banner */}
      <div className="bg-gradient-to-r from-blue-700 to-blue-500 h-40" />

      {/* Profile section */}
      <div className="max-w-5xl mx-auto px-4">
        <div className="relative -mt-16 mb-6 flex items-end justify-between">
          {/* Avatar */}
          <div className="flex items-end gap-4">
            <div className="w-28 h-28 rounded-2xl border-4 border-white shadow-lg bg-blue-600 flex items-center justify-center text-white text-3xl font-bold flex-shrink-0">
              {user.avatar_url ? (
                <img src={user.avatar_url} alt={user.full_name} className="w-full h-full object-cover rounded-2xl" />
              ) : initials}
            </div>
            <div className="mb-2">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-gray-900">{user.full_name}</h1>
                {user.is_verified && (
                  <span className="bg-blue-100 text-blue-700 text-xs font-medium px-2 py-0.5 rounded-full">
                    ✓ Verified
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-500">Member since {joinYear}</p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="mb-2 flex gap-2">
            {isOwnProfile ? (
              <button
                onClick={() => navigate('/sell')}
                className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
              >
                + List a car
              </button>
            ) : (
              <button
                onClick={() => navigate(`/inbox?user=${id}`)}
                className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
              >
                💬 Message
              </button>
            )}
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl p-5 text-center border border-gray-100 shadow-sm">
            <p className="text-3xl font-bold text-gray-900">{listings?.length ?? 0}</p>
            <p className="text-sm text-gray-500 mt-1">Active listings</p>
          </div>
          <div className="bg-white rounded-xl p-5 text-center border border-gray-100 shadow-sm">
            <p className="text-3xl font-bold text-gray-900">
              {listings?.reduce((sum: number, l: any) => sum + (l.views || 0), 0) ?? 0}
            </p>
            <p className="text-sm text-gray-500 mt-1">Total views</p>
          </div>
          <div className="bg-white rounded-xl p-5 text-center border border-gray-100 shadow-sm">
            <p className="text-3xl font-bold text-gray-900">{joinYear}</p>
            <p className="text-sm text-gray-500 mt-1">Member since</p>
          </div>
        </div>

        {/* Contact info */}
        {(user.phone || user.email) && (
          <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm mb-8">
            <h2 className="font-semibold text-gray-800 mb-3">Contact</h2>
            <div className="flex gap-6">
              {user.email && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span>✉️</span> {user.email}
                </div>
              )}
              {user.phone && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span>📞</span> {user.phone}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Listings */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-800 text-lg">
              {isOwnProfile ? 'My listings' : `${user.full_name.split(' ')[0]}'s listings`}
            </h2>
            {isOwnProfile && listings?.length > 0 && (
              <button
                onClick={() => navigate('/sell')}
                className="text-sm text-blue-600 hover:underline"
              >
                + Add new
              </button>
            )}
          </div>

          {loadingListings ? (
            <div className="flex justify-center py-10"><Spinner /></div>
          ) : listings?.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
              <p className="text-4xl mb-3">🚗</p>
              <p className="font-medium text-gray-600">No listings yet</p>
              {isOwnProfile && (
                <button
                  onClick={() => navigate('/sell')}
                  className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg text-sm hover:bg-blue-700"
                >
                  List your first car
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {listings?.map((l: any) => <CarCard key={l.id} listing={l} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}