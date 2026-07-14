import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { listingsService } from '../services/listings'
import CarCard from '../components/common/CarCard'
import Spinner from '../components/common/Spinner'
import { useState } from 'react'

const popularMakes = [
  {
    name: 'BMW',
    logo: (
      <svg viewBox="0 0 100 100" className="w-10 h-10">
        <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="3"/>
        <circle cx="50" cy="50" r="35" fill="none" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M50,2 L50,98" stroke="currentColor" strokeWidth="2"/>
        <path d="M2,50 L98,50" stroke="currentColor" strokeWidth="2"/>
        <path d="M50,15 Q35,15 35,50 L50,50 Z" fill="currentColor" opacity="0.8"/>
        <path d="M50,50 Q65,50 65,15 L50,15 Z" fill="currentColor" opacity="0.3"/>
        <path d="M50,85 Q65,85 65,50 L50,50 Z" fill="currentColor" opacity="0.8"/>
        <path d="M50,50 Q35,50 35,85 L50,85 Z" fill="currentColor" opacity="0.3"/>
      </svg>
    )
  },
  {
    name: 'Mercedes',
    logo: (
      <svg viewBox="0 0 100 100" className="w-10 h-10">
        <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="3"/>
        <path d="M50,4 L50,50 L88,73" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round"/>
        <path d="M50,50 L12,73" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round"/>
      </svg>
    )
  },
  {
    name: 'Toyota',
    logo: (
      <svg viewBox="0 0 100 60" className="w-14 h-8">
        <ellipse cx="50" cy="30" rx="30" ry="18" fill="none" stroke="currentColor" strokeWidth="3"/>
        <ellipse cx="50" cy="30" rx="13" ry="18" fill="none" stroke="currentColor" strokeWidth="3"/>
        <ellipse cx="50" cy="12" rx="20" ry="8" fill="none" stroke="currentColor" strokeWidth="3"/>
      </svg>
    )
  },
  {
    name: 'Ford',
    logo: (
      <svg viewBox="0 0 120 60" className="w-14 h-8">
        <ellipse cx="60" cy="30" rx="56" ry="26" fill="none" stroke="currentColor" strokeWidth="3"/>
        <text x="60" y="37" textAnchor="middle" fontSize="22" fontStyle="italic" fontWeight="bold" fill="currentColor" fontFamily="serif">Ford</text>
      </svg>
    )
  },
  {
    name: 'Audi',
    logo: (
      <svg viewBox="0 0 140 50" className="w-16 h-8">
        <circle cx="25" cy="25" r="20" fill="none" stroke="currentColor" strokeWidth="3"/>
        <circle cx="55" cy="25" r="20" fill="none" stroke="currentColor" strokeWidth="3"/>
        <circle cx="85" cy="25" r="20" fill="none" stroke="currentColor" strokeWidth="3"/>
        <circle cx="115" cy="25" r="20" fill="none" stroke="currentColor" strokeWidth="3"/>
      </svg>
    )
  },
  {
    name: 'Tesla',
    logo: (
      <svg viewBox="0 0 100 100" className="w-10 h-10">
        <path d="M50,15 Q20,15 10,25 Q30,25 50,20 Q70,25 90,25 Q80,15 50,15 Z" fill="currentColor"/>
        <path d="M50,20 L50,90" stroke="currentColor" strokeWidth="6" strokeLinecap="round"/>
        <path d="M35,20 L50,20 L65,20" stroke="currentColor" strokeWidth="4" fill="none"/>
      </svg>
    )
  },
  {
    name: 'Honda',
    logo: (
      <svg viewBox="0 0 100 100" className="w-10 h-10">
        <rect x="10" y="10" width="80" height="80" rx="8" fill="none" stroke="currentColor" strokeWidth="3"/>
        <path d="M25,70 L25,30 L40,30 L40,47 L60,47 L60,30 L75,30 L75,70 L60,70 L60,53 L40,53 L40,70 Z" fill="currentColor"/>
      </svg>
    )
  },
  {
    name: 'Porsche',
    logo: (
      <svg viewBox="0 0 100 100" className="w-10 h-10">
        <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="3"/>
        <path d="M50,4 L50,96" stroke="currentColor" strokeWidth="2"/>
        <path d="M4,50 L96,50" stroke="currentColor" strokeWidth="2"/>
        <path d="M50,4 L50,50 L20,30 Z" fill="currentColor" opacity="0.6"/>
        <path d="M50,50 L80,30 L50,4 Z" fill="currentColor" opacity="0.3"/>
      </svg>
    )
  },
]

const stats = [
  { value: '10K+', label: 'Listings' },
  { value: '150+', label: 'Countries' },
  { value: '50K+', label: 'Happy buyers' },
  { value: '$2B+', label: 'In sales' },
]

const bodyTypes = [
  {
    name: 'Sedan',
    slug: 'sedan',
    svg: (
      <svg viewBox="0 0 100 40" className="w-20 h-10 fill-current">
        <path d="M8,28 L8,22 Q8,18 12,18 L28,18 Q32,10 38,8 L62,8 Q70,8 74,14 L88,18 Q92,18 92,22 L92,28 Q92,30 90,30 L84,30 Q84,24 78,24 Q72,24 72,30 L28,30 Q28,24 22,24 Q16,24 16,30 L10,30 Q8,30 8,28 Z"/>
      </svg>
    )
  },
  {
    name: 'SUV',
    slug: 'suv',
    svg: (
      <svg viewBox="0 0 100 40" className="w-20 h-10 fill-current">
        <path d="M8,28 L8,20 Q8,16 12,16 L22,16 L26,8 L74,8 L80,16 L88,16 Q92,16 92,20 L92,28 Q92,30 90,30 L84,30 Q84,24 78,24 Q72,24 72,30 L28,30 Q28,24 22,24 Q16,24 16,30 L10,30 Q8,30 8,28 Z"/>
      </svg>
    )
  },
  {
    name: 'Coupe',
    slug: 'coupe',
    svg: (
      <svg viewBox="0 0 100 40" className="w-20 h-10 fill-current">
        <path d="M8,28 L8,23 Q8,19 12,19 L24,19 Q30,10 45,8 L68,8 Q76,8 80,14 L88,19 Q92,19 92,23 L92,28 Q92,30 90,30 L84,30 Q84,24 78,24 Q72,24 72,30 L28,30 Q28,24 22,24 Q16,24 16,30 L10,30 Q8,30 8,28 Z"/>
      </svg>
    )
  },
  {
    name: 'Truck',
    slug: 'truck',
    svg: (
      <svg viewBox="0 0 100 40" className="w-20 h-10 fill-current">
        <path d="M8,28 L8,18 L12,18 L12,12 L50,12 L50,18 L88,18 Q92,18 92,22 L92,28 Q92,30 90,30 L84,30 Q84,24 78,24 Q72,24 72,30 L28,30 Q28,24 22,24 Q16,24 16,30 L10,30 Q8,30 8,28 Z"/>
      </svg>
    )
  },
  {
    name: 'Electric',
    slug: 'electric',
    svg: (
      <svg viewBox="0 0 100 40" className="w-20 h-10 fill-current">
        <path d="M8,28 L8,22 Q8,18 12,18 L30,18 Q34,10 42,8 L64,8 Q72,8 76,14 L88,18 Q92,18 92,22 L92,28 Q92,30 90,30 L84,30 Q84,24 78,24 Q72,24 72,30 L28,30 Q28,24 22,24 Q16,24 16,30 L10,30 Q8,30 8,28 Z M46,20 L50,12 L54,20 L51,20 L51,26 L49,26 L49,20 Z"/>
      </svg>
    )
  },
  {
    name: 'Convertible',
    slug: 'convertible',
    svg: (
      <svg viewBox="0 0 100 40" className="w-20 h-10 fill-current">
        <path d="M8,28 L8,22 Q8,18 12,18 L26,18 Q32,14 42,12 L64,12 Q72,12 76,18 L88,18 Q92,18 92,22 L92,28 Q92,30 90,30 L84,30 Q84,24 78,24 Q72,24 72,30 L28,30 Q28,24 22,24 Q16,24 16,30 L10,30 Q8,30 8,28 Z"/>
      </svg>
    )
  },
]

export default function HomePage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [activeTab, setActiveTab] = useState<'buy' | 'sell'>('buy')

  const { data: featured, isLoading } = useQuery({
    queryKey: ['listings', 'featured'],
    queryFn: () => listingsService.search({ limit: 8 }),
  })

  return (
    <div className="min-h-screen bg-gray-950 text-white">

      {/* HERO */}
      <section className="relative overflow-hidden">
        {/* Gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-950 via-blue-950 to-gray-950" />
        
        {/* Animated grid */}
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: 'linear-gradient(rgba(59,130,246,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.3) 1px, transparent 1px)',
            backgroundSize: '60px 60px'
          }}
        />

        {/* Glow effects */}
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-blue-600 rounded-full opacity-10 blur-3xl" />
        <div className="absolute bottom-10 right-1/4 w-64 h-64 bg-purple-600 rounded-full opacity-10 blur-3xl" />

        <div className="relative max-w-5xl mx-auto px-4 pt-24 pb-32 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 rounded-full px-4 py-1.5 text-blue-400 text-xs font-medium mb-8">
            <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" />
            The future of car marketplace
          </div>

          <h1 className="text-4xl sm:text-7xl font-bold mb-6 leading-tight">
            Find Your
            <span className="block bg-gradient-to-r from-blue-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
              Perfect Drive
            </span>
          </h1>

          <p className="text-gray-400 text-lg mb-12 max-w-xl mx-auto">
            The world's most advanced car marketplace. Buy and sell with confidence, anywhere on the planet.
          </p>

          {/* Search box */}
          <div className="max-w-2xl mx-auto">
            {/* Tabs */}
            <div className="flex bg-white/5 border border-white/10 rounded-xl p-1 mb-3 w-fit mx-auto">
              <button
                onClick={() => setActiveTab('buy')}
                className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === 'buy'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Buy a car
              </button>
              <button
                onClick={() => setActiveTab('sell')}
                className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === 'sell'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Sell a car
              </button>
            </div>

            {activeTab === 'buy' ? (
              <div className="flex gap-2 bg-white/5 border border-white/10 rounded-2xl p-2 backdrop-blur-sm">
                <input
                  type="text"
                  placeholder="Search make, model, keyword..."
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && navigate(`/search?q=${encodeURIComponent(query)}`)}
                  className="flex-1 px-4 py-3 bg-transparent text-white placeholder-gray-500 focus:outline-none text-sm"
                />
                <button
                  onClick={() => navigate(`/search?q=${encodeURIComponent(query)}`)}
                  className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl text-sm font-medium transition-colors"
                >
                  Search →
                </button>
              </div>
            ) : (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center backdrop-blur-sm">
                <p className="text-gray-300 text-sm mb-4">List your car and reach millions of buyers worldwide</p>
                <button
                  onClick={() => navigate('/sell')}
                  className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-xl text-sm font-medium transition-colors"
                >
                  + List your car for free
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="border-y border-white/5 bg-white/2">
        <div className="max-w-5xl mx-auto px-4 py-10 grid grid-cols-2 sm:grid-cols-4 gap-6">
          {stats.map(s => (
            <div key={s.label} className="text-center">
              <p className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                {s.value}
              </p>
              <p className="text-gray-500 text-sm mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* BROWSE BY TYPE */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xl font-semibold text-white">Browse by type</h2>
          <button onClick={() => navigate('/search')} className="text-blue-400 text-sm hover:text-blue-300 transition-colors">
            View all →
          </button>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {bodyTypes.map(b => (
            <button
              key={b.name}
              onClick={() => navigate(`/search?body_type=${b.slug}`)}
              className="group bg-white/5 hover:bg-blue-600/20 border border-white/10 hover:border-blue-500/40 rounded-2xl p-4 flex flex-col items-center gap-3 transition-all"
            >
              <div className="text-gray-400 group-hover:text-blue-400 transition-colors">
                {b.svg}
              </div>
              <p className="text-xs text-gray-400 group-hover:text-blue-400 font-medium transition-colors">{b.name}</p>
            </button>
          ))}
        </div>
      </section>


      {/* BROWSE BY MAKE */}
      <section className="max-w-5xl mx-auto px-4 pb-16">
        <h2 className="text-xl font-semibold text-white mb-6">Popular brands</h2>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
          {popularMakes.map(m => (
            <button
              key={m.name}
              onClick={() => navigate(`/search?make=${m.name}`)}
              className="group flex flex-col items-center gap-2 p-3 bg-white/5 hover:bg-blue-600/20 border border-white/10 hover:border-blue-500/40 rounded-2xl transition-all"
            >
              <div className="text-gray-400 group-hover:text-blue-400 transition-colors">
                {m.logo}
              </div>
              <p className="text-xs text-gray-500 group-hover:text-blue-400 transition-colors font-medium">{m.name}</p>
            </button>
          ))}
        </div>
      </section>

      {/* LATEST LISTINGS */}
      <section className="max-w-5xl mx-auto px-4 pb-20">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-xl font-semibold text-white">Latest listings</h2>
            <p className="text-gray-500 text-sm mt-1">Fresh cars added daily</p>
          </div>
          <button
            onClick={() => navigate('/search')}
            className="text-blue-400 text-sm hover:text-blue-300"
          >
            View all →
          </button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16"><Spinner /></div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featured?.map((l: any) => <CarCard key={l.id} listing={l} dark />)}
          </div>
        )}
      </section>

      {/* CTA BANNER */}
      <section className="max-w-5xl mx-auto px-4 pb-20">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 to-purple-600 p-10 text-center">
          <div className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
              backgroundSize: '30px 30px'
            }}
          />
          <h2 className="relative text-3xl font-bold text-white mb-3">Ready to sell your car?</h2>
          <p className="relative text-blue-100 mb-6">List for free and reach buyers worldwide in minutes</p>
          <button
            onClick={() => navigate('/sell')}
            className="relative bg-white text-blue-600 px-8 py-3 rounded-xl font-semibold hover:bg-blue-50 transition-colors"
          >
            List your car free →
          </button>
        </div>
      </section>

    </div>
  )
}