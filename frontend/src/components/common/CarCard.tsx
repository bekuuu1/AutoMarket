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

export default function CarCard({ listing, dark = false }: { listing: Listing, dark?: boolean }) {
  const photo = listing.photo_urls?.[0]

  return (
    <Link
      to={`/listing/${listing.slug}`}
      className={`rounded-2xl overflow-hidden transition-all block group ${
        dark
          ? 'bg-white/5 border border-white/10 hover:border-blue-500/40 hover:bg-white/8'
          : 'bg-white border border-gray-200 hover:border-gray-400 hover:shadow-sm'
      }`}
    >
      {/* Photo */}
      <div className="relative h-44 bg-gray-800 overflow-hidden">
        {photo ? (
          <>
            <img src={photo} alt="" className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-50" />
            <img src={photo} alt={listing.title} className="relative z-10 w-full h-full object-contain" loading="lazy" />
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-600 text-4xl">🚗</div>
        )}
        {listing.is_featured && (
          <span className="absolute top-2 right-2 z-20 text-xs font-medium px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
            Featured
          </span>
        )}
      </div>

      {/* Info */}
      <div className="p-3">
        <p className={`font-medium text-sm truncate ${dark ? 'text-white' : 'text-gray-900'}`}>
          {listing.title}
        </p>
        <p className={`text-xs mt-0.5 ${dark ? 'text-gray-500' : 'text-gray-400'}`}>
          {listing.year} · {listing.transmission ?? '—'} · {listing.fuel_type ?? '—'}
        </p>
        <p className="text-blue-400 font-semibold mt-2">
          ${listing.price.toLocaleString()}
        </p>
        <div className={`flex justify-between mt-2 text-xs ${dark ? 'text-gray-600' : 'text-gray-400'}`}>
          <span>{listing.mileage.toLocaleString()} mi</span>
          <span>{listing.city ?? listing.country ?? '—'}</span>
        </div>
      </div>
    </Link>
  )
}