import { Link } from 'react-router-dom'

interface Listing {
  id: string
  slug: string
  title: string
  make: string
  model: string
  year: number
  mileage: number
  price: number
  fuel_type?: string
  transmission?: string
  city?: string
  country?: string
  photo_urls: string[]
  is_featured: boolean
  status: string
}

export default function CarCard({ listing }: { listing: Listing }) {
  const photo = listing.photo_urls?.[0]

  return (
    <Link
      to={`/listing/${listing.slug}`}
      className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:border-gray-400 hover:shadow-sm transition-all block"
    >
      {/* Photo */}
      <div className="relative h-48 bg-gray-100 overflow-hidden">
  {photo ? (
    <img
      src={photo}
      alt={listing.title}
      className="w-full h-full object-cover"
      loading="lazy"
    />
  ) : (
    <div className="w-full h-full flex items-center justify-center text-gray-300 text-4xl">
      🚗
    </div>
  )}
        <span className="absolute top-2 left-2 text-xs font-medium px-2 py-0.5 rounded-full bg-white border border-gray-200">
          {listing.status === 'active' ? 'Used' : listing.status}
        </span>
        {listing.is_featured && (
          <span className="absolute top-2 right-2 text-xs font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
            Featured
          </span>
        )}
      </div>

      {/* Info */}
      <div className="p-3">
        <p className="font-medium text-gray-900 text-sm truncate">{listing.title}</p>
        <p className="text-xs text-gray-400 mt-0.5">
          {listing.year} · {listing.transmission ?? '—'} · {listing.fuel_type ?? '—'}
        </p>
        <p className="text-blue-600 font-semibold mt-2">
          ${listing.price.toLocaleString()}
        </p>
        <div className="flex justify-between mt-2 text-xs text-gray-400">
          <span>{listing.mileage.toLocaleString()} mi</span>
          <span>{listing.city ?? listing.country ?? '—'}</span>
        </div>
      </div>
    </Link>
  )
}