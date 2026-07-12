import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { listingsService } from '../services/listings'
import { useAuthStore } from '../store/authStore'
import api from '../services/api'
import toast from 'react-hot-toast'
import Spinner from '../components/common/Spinner'


export default function ListingPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const [activePhoto, setActivePhoto] = useState(0)
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)

  const { data: listing, isLoading } = useQuery({
    queryKey: ['listing', slug],
    queryFn: () => listingsService.getBySlug(slug!),
    enabled: !!slug,
  })

  async function sendMessage() {
    if (!user) { navigate('/login'); return }
    if (!message.trim()) return
    setSending(true)
    try {
      await api.post('/messages', {
        receiver_id: listing.seller_id,
        listing_id: listing.id,
        content: message,
      })
      toast.success('Message sent!')
      setMessage('')
    } catch {
      toast.error('Failed to send message')
    } finally {
      setSending(false)
    }
  }

  if (isLoading) return (
    <div className="flex justify-center py-32"><Spinner size="lg" /></div>
  )
  if (!listing) return (
    <div className="text-center py-32 text-gray-400">Listing not found</div>
  )

  const specs = [
    { label: 'Year',         value: listing.year },
    { label: 'Mileage',      value: `${listing.mileage?.toLocaleString()} mi` },
    { label: 'Fuel',         value: listing.fuel_type },
    { label: 'Transmission', value: listing.transmission },
    { label: 'Body',         value: listing.body_type },
    { label: 'Color',        value: listing.color },
    { label: 'Engine',       value: listing.engine_size ? `${listing.engine_size}L` : null },
    { label: 'Doors',        value: listing.doors },
  ].filter(s => s.value)

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left — photos + details */}
        <div className="lg:col-span-2 space-y-6">

          {/* Photo gallery */}
          <div>
            <div className="rounded-xl overflow-hidden bg-gray-100 h-72 lg:h-96">
  {listing.photo_urls?.length > 0 ? (
    <img
      src={listing.photo_urls[activePhoto]}
      alt={listing.title}
      className="w-full h-full object-contain"
    />
  ) : (
    <div className="w-full h-full flex items-center justify-center text-gray-300 text-6xl">🚗</div>
  )}
</div>
            {listing.photo_urls?.length > 1 && (
              <div className="flex gap-2 mt-2 overflow-x-auto pb-1">
                {listing.photo_urls.map((url: string, i: number) => (
                  <button
                    key={i}
                    onClick={() => setActivePhoto(i)}
                    className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                      i === activePhoto ? 'border-blue-500' : 'border-transparent'
                    }`}
                  >
                    <img src={url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title + price */}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{listing.title}</h1>
            <p className="text-3xl font-bold text-blue-600 mt-1">
              ${listing.price?.toLocaleString()}
            </p>
            <p className="text-sm text-gray-400 mt-1">
              {listing.city}{listing.city && listing.country ? ', ' : ''}{listing.country}
              {' · '}{listing.views} views
            </p>
          </div>

          {/* Specs grid */}
          <div>
            <h2 className="font-semibold text-gray-800 mb-3">Specifications</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {specs.map(s => (
                <div key={s.label} className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400">{s.label}</p>
                  <p className="text-sm font-medium text-gray-800 mt-0.5 capitalize">{s.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Description */}
          {listing.description && (
            <div>
              <h2 className="font-semibold text-gray-800 mb-2">Description</h2>
              <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                {listing.description}
              </p>
            </div>
          )}
        </div>

        {/* Right — contact seller */}
        <div className="space-y-4">
          <div className="bg-white border border-gray-200 rounded-xl p-5 sticky top-20">
            <h2 className="font-semibold text-gray-800 mb-4">Contact seller</h2>
            <textarea
              value={message}
              onChange={e => setMessage(e.target.value)}
              rows={4}
              placeholder={`Hi, I'm interested in your ${listing.year} ${listing.make} ${listing.model}. Is it still available?`}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
            <button
              onClick={sendMessage}
              disabled={sending || !message.trim()}
              className="w-full mt-3 bg-blue-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {sending ? 'Sending...' : 'Send message'}
            </button>
            {!user && (
              <p className="text-xs text-gray-400 text-center mt-2">
                You'll be asked to sign in first
              </p>
            )}
          </div>
        </div>
        {user?.id === listing.seller_id && (
  <div className="bg-white border border-gray-200 rounded-xl p-5">
    <h2 className="font-semibold text-gray-800 mb-3">Manage listing</h2>
    <div className="flex flex-col gap-2">
      <button
        onClick={() => navigate(`/listing/${listing.slug}/edit/${listing.id}`)}
        className="w-full py-2 border border-gray-200 rounded-lg text-sm hover:bg-gray-50"
      >
        ✏️ Edit listing
      </button>
      <button
        onClick={async () => {
          if (!confirm('Are you sure you want to delete this listing?')) return
          try {
            await listingsService.delete(listing.id)
            toast.success('Listing deleted')
            navigate('/')
          } catch {
            toast.error('Failed to delete')
          }
        }}
        className="w-full py-2 border border-red-200 text-red-600 rounded-lg text-sm hover:bg-red-50"
      >
        🗑️ Delete listing
      </button>
    </div>
  </div>
)}
      </div>
    </div>
  )
}