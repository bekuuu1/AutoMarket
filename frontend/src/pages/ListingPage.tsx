import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { listingsService } from '../services/listings'
import { useAuthStore } from '../store/authStore'
import api from '../services/api'
import toast from 'react-hot-toast'
import Spinner from '../components/common/Spinner'
import { useTheme } from '../hooks/useTheme'

export default function ListingPage() {
  const { slug }    = useParams<{ slug: string }>()
  const navigate    = useNavigate()
  const user        = useAuthStore(s => s.user)
  const [activePhoto, setActivePhoto] = useState(0)
  const [message, setMessage]         = useState('')
  const [sending, setSending]         = useState(false)
  const { isDark, bg, text } = useTheme()

  const { data: listing, isLoading } = useQuery({
    queryKey: ['listing', slug],
    queryFn:  () => listingsService.getBySlug(slug!),
    enabled:  !!slug,
  })

  async function sendMessage() {
    if (!user) { navigate('/login'); return }
    if (!message.trim()) return
    setSending(true)
    try {
      await api.post('/messages', {
        receiver_id: listing?.seller_id,
        listing_id:  listing?.id,
        content:     message,
      })
      toast.success('Message sent!')
      setMessage('')
    } catch {
      toast.error('Failed to send message')
    } finally {
      setSending(false)
    }
  }

  async function handleDelete() {
    if (!confirm('Delete this listing?')) return
    try {
      await listingsService.delete(listing?.id)
      toast.success('Listing deleted')
      navigate('/')
    } catch {
      toast.error('Failed to delete')
    }
  }

  if (isLoading) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <Spinner size="lg" />
    </div>
  )
  if (!listing) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center text-gray-500">
      Listing not found
    </div>
  )

  const specs = [
    { label: 'Year',         value: listing.year },
    { label: 'Mileage',      value: listing.mileage ? `${listing.mileage.toLocaleString()} mi` : null },
    { label: 'Fuel',         value: listing.fuel_type },
    { label: 'Transmission', value: listing.transmission },
    { label: 'Body',         value: listing.body_type },
    { label: 'Color',        value: listing.color },
    { label: 'Engine',       value: listing.engine_size ? `${listing.engine_size}L` : null },
    { label: 'Doors',        value: listing.doors },
  ].filter(s => s.value)

  const isOwner = user?.id === listing.seller_id
  const hasPhotos = Array.isArray(listing.photo_urls) && listing.photo_urls.length > 0
  const photoArray = Array.isArray(listing.photo_urls) ? listing.photo_urls : []

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-white transition-colors duration-300">

      {/* Hero photo */}
      <div className="relative h-[40vh] md:h-[50vh] bg-gray-900 overflow-hidden">
        {hasPhotos ? (
          <>
            <img src={photoArray[activePhoto]} alt=""
              className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-30" />
            <img src={photoArray[activePhoto]} alt={listing.title}
              className="relative z-10 w-full h-full object-contain" />
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-700 text-8xl">🚗</div>
        )}

        {/* Gradient overlay bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-gray-950 to-transparent z-20" />

        {/* Back button */}
        <button onClick={() => navigate(-1)}
          className="absolute top-4 left-4 z-30 bg-black/40 hover:bg-black/60 backdrop-blur-sm text-white px-4 py-2 rounded-xl text-sm transition-colors">
          ← Back
        </button>
      </div>

      {/* Thumbnails */}
      {photoArray.length > 1 && (
        <div className="flex gap-2 px-6 -mt-8 relative z-30 overflow-x-auto pb-2">
          {photoArray.map((url: string, i: number) => (
            <button key={i} onClick={() => setActivePhoto(i)}
              className={`flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                i === activePhoto ? 'border-blue-500' : 'border-white/10 hover:border-white/30'
              }`}>
              <img src={url} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}

      <div className="max-w-5xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left */}
        <div className="lg:col-span-2 space-y-8">

          {/* Title + price */}
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-white">{listing.title}</h1>
                <p className="text-gray-500 text-sm mt-1">
                  {listing.city}{listing.city && listing.country ? ', ' : ''}{listing.country}
                  {' · '}{listing.views ?? 0} views
                </p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-4xl font-bold text-blue-400">${listing.price?.toLocaleString()}</p>
              </div>
            </div>
          </div>

          {/* Specs */}
          <div>
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Specifications</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {specs.map(s => (
                <div key={s.label} className="bg-white/5 border border-white/10 rounded-2xl p-4">
                  <p className="text-xs text-gray-500 mb-1">{s.label}</p>
                  <p className="text-sm font-medium text-white capitalize">{s.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Description */}
          {listing.description && (
            <div>
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Description</h2>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-line">{listing.description}</p>
              </div>
            </div>
          )}
        </div>

        {/* Right */}
        <div className="space-y-4">

          {/* Contact seller */}
          {!isOwner && (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-5 sticky top-20">
              <h2 className="font-semibold text-white mb-4">Contact seller</h2>
              <textarea
                value={message}
                onChange={e => setMessage(e.target.value)}
                rows={4}
                placeholder={`Hi, I'm interested in your ${listing.year ?? ''} ${listing.make ?? ''} ${listing.model ?? ''}. Is it still available?`}
                className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-blue-500/50 resize-none"
              />
              <button onClick={sendMessage} disabled={sending || !message.trim()}
                className="w-full mt-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white py-3 rounded-xl text-sm font-medium transition-colors">
                {sending ? 'Sending...' : 'Send message'}
              </button>
              {!user && <p className="text-xs text-gray-600 text-center mt-2">You'll be asked to sign in first</p>}
            </div>
          )}

          {/* Owner controls */}
          {isOwner && (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
              <h2 className="font-semibold text-white mb-4">Manage listing</h2>
              <div className="space-y-2">
                <button
                  onClick={() => navigate(`/listing/${listing.slug}/edit/${listing.id}`)}
                  className="w-full py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm text-gray-300 hover:text-white transition-all"
                >
                  ✏️ Edit listing
                </button>
                <button onClick={handleDelete}
                  className="w-full py-2.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-xl text-sm text-red-400 hover:text-red-300 transition-all">
                  🗑️ Delete listing
                </button>
              </div>
            </div>
          )}

          {/* Listing info */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Listed</span>
                <span className="text-gray-300">{listing.created_at ? new Date(listing.created_at).toLocaleDateString() : ''}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Status</span>
                <span className="text-green-400 capitalize">{listing.status}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Views</span>
                <span className="text-gray-300">{listing.views ?? 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}