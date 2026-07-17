import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { listingsService } from '../services/listings'
import { useAuthStore } from '../store/authStore'
import Spinner from '../components/common/Spinner'
import toast from 'react-hot-toast'
import api from '../services/api'

export default function MyListingsPage() {
  const navigate = useNavigate()
  const currentUser = useAuthStore(s => s.user)
  const qc = useQueryClient()

  const { data: listings, isLoading } = useQuery({
    queryKey: ['my-listings'],
    queryFn: () => listingsService.search({ seller_id: currentUser?.id, limit: 50 }),
    enabled: !!currentUser,
  })

  const { data: savedListings, isLoading: loadingSaved } = useQuery({
    queryKey: ['saved-listings'],
    queryFn: () => api.get('/saved/listings').then(r => r.data),
    enabled: !!currentUser,
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => listingsService.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-listings'] })
      toast.success('Listing deleted')
    },
  })

  // Safe Reduce
  const totalViews = Array.isArray(listings)
    ? listings.reduce((sum: number, l: any) => sum + (l.views || 0), 0)
    : 0

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-white transition-colors duration-300">
      <div className="max-w-5xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">My listings</h1>
            <p className="text-gray-500 text-sm mt-1">Manage your car listings</p>
          </div>
          <button
            onClick={() => navigate('/sell')}
            className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors"
          >
            + Add listing
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 text-center">
            <p className="text-3xl font-bold text-white">{Array.isArray(listings) ? listings.length : 0}</p>
            <p className="text-sm text-gray-500 mt-1">Active listings</p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 text-center">
            <p className="text-3xl font-bold text-white">{totalViews}</p>
            <p className="text-sm text-gray-500 mt-1">Total views</p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 text-center col-span-2 sm:col-span-1">
            <p className="text-3xl font-bold text-white">{Array.isArray(savedListings) ? savedListings.length : 0}</p>
            <p className="text-sm text-gray-500 mt-1">Saved cars</p>
          </div>
        </div>

        {/* My listings */}
        <div className="mb-10">
          <h2 className="text-lg font-semibold text-white mb-4">Active listings</h2>
          {isLoading ? (
            <div className="flex justify-center py-10"><Spinner /></div>
          ) : (!Array.isArray(listings) || listings.length === 0) ? (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center">
              <p className="text-4xl mb-3">🚗</p>
              <p className="text-gray-400">No listings yet</p>
              <button
                onClick={() => navigate('/sell')}
                className="mt-4 bg-blue-600 hover:bg-blue-500 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition-colors"
              >
                List your first car
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {listings.map((l: any) => (
                <div key={l.id} className="bg-white/5 border border-white/10 rounded-2xl p-4 flex gap-4 items-center hover:border-white/20 transition-all">
                  {/* Photo */}
                  <div className="w-20 h-16 rounded-xl overflow-hidden bg-gray-800 flex-shrink-0">
                    {l.photo_urls?.[0] ? (
                      <img src={l.photo_urls[0]} alt={l.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">🚗</div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium text-sm truncate">{l.title}</p>
                    <p className="text-blue-400 font-semibold text-sm mt-0.5">${l.price?.toLocaleString()}</p>
                    <div className="flex gap-3 mt-1">
                      <span className="text-xs text-gray-500">{l.views} views</span>
                      <span className="text-xs text-gray-500">{l.year}</span>
                      <span className="text-xs text-gray-500 capitalize">{l.status}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 flex-shrink-0">
                    <button
                      onClick={() => navigate(`/listing/${l.slug}`)}
                      className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-xs text-gray-400 hover:text-white transition-colors"
                    >
                      View
                    </button>
                    <button
                      onClick={() => navigate(`/listing/${l.slug}/edit/${l.id}`)}
                      className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-xs text-gray-400 hover:text-white transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('Delete this listing?')) deleteMutation.mutate(l.id)
                      }}
                      className="px-3 py-1.5 bg-red-500/10 border border-red-500/20 rounded-lg text-xs text-red-400 hover:text-red-300 transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Saved listings */}
        <div>
          <h2 className="text-lg font-semibold text-white mb-4">❤️ Saved cars</h2>
          {loadingSaved ? (
            <div className="flex justify-center py-10"><Spinner /></div>
          ) : (!Array.isArray(savedListings) || savedListings.length === 0) ? (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
              <p className="text-gray-500 text-sm">No saved listings yet — tap 🤍 on any car to save it</p>
            </div>
          ) : (
            <div className="space-y-3">
              {savedListings.map((l: any) => (
                <div key={l.id}
                  onClick={() => navigate(`/listing/${l.slug}`)}
                  className="bg-white/5 border border-white/10 rounded-2xl p-4 flex gap-4 items-center hover:border-white/20 cursor-pointer transition-all"
                >
                  <div className="w-20 h-16 rounded-xl overflow-hidden bg-gray-800 flex-shrink-0">
                    {l.photo_urls?.[0] ? (
                      <img src={l.photo_urls[0]} alt={l.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">🚗</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium text-sm truncate">{l.title}</p>
                    <p className="text-blue-400 font-semibold text-sm mt-0.5">${l.price?.toLocaleString()}</p>
                    <p className="text-xs text-gray-500 mt-1">{l.city}{l.city && l.country ? ', ' : ''}{l.country}</p>
                  </div>
                  <span className="text-red-400 text-xl flex-shrink-0">❤️</span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}