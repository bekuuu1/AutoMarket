import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { listingsService } from '../services/listings'
import CarCard from '../components/common/CarCard'
import Spinner from '../components/common/Spinner'
import { useState } from 'react'
import { useTheme } from '../hooks/useTheme'


const bodyTypes = [
  { name: 'Sedan',       slug: 'sedan' },
  { name: 'SUV',         slug: 'suv' },
  { name: 'Coupe',       slug: 'coupe' },
  { name: 'Truck',       slug: 'truck' },
  { name: 'Hatchback',   slug: 'hatchback' },
  { name: 'Convertible', slug: 'convertible' },
  { name: 'Wagon',       slug: 'wagon' },
  { name: 'Van',         slug: 'van' },
]

const popularMakes = [
  { name: 'BMW',        logo: '/logos/bmw.svg' },
  { name: 'Mercedes',   logo: '/logos/mercedes.svg' },
  { name: 'Toyota',     logo: '/logos/toyota.svg' },
  { name: 'Ford',       logo: '/logos/ford.svg' },
  { name: 'Audi',       logo: '/logos/audi.svg' },
  { name: 'Tesla',      logo: '/logos/tesla.svg' },
  { name: 'Honda',      logo: '/logos/honda.svg' },
  { name: 'Volkswagen', logo: '/logos/volkswagen.svg' },
  { name: 'Porsche',    logo: '/logos/porsche.svg' },
  { name: 'Lexus',      logo: '/logos/lexus.svg' },
  { name: 'Hyundai',    logo: '/logos/hyundai.svg' },
  { name: 'Kia',        logo: '/logos/kia.svg' },
]

 const stats = [
  { value: '10K+', label: 'Listings' },
  { value: '150+', label: 'Countries' },
  { value: '50K+', label: 'Happy buyers' },
  { value: '$2B+', label: 'In sales' },
]

export default function HomePage() {
  const { isDark, bg } = useTheme()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [activeTab, setActiveTab] = useState<'buy' | 'sell'>('buy')

  const { data: featured, isLoading } = useQuery({
    queryKey: ['listings', 'featured'],
    queryFn: () => listingsService.search({ limit: 8 }),
  })

  return (
     <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300">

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
      <section className="border-y border-white/5 bg-white/5">
        <div className="max-w-5xl mx-auto px-4 py-10 grid grid-cols-2 sm:grid-cols-4 gap-6">
          {stats.map((s) => (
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
          <div>
            <h2 className="text-xl font-semibold text-white">Browse by type</h2>
            <p className="text-gray-400 text-sm mt-1">Find the body style that fits your life</p>
          </div>
          <button
            onClick={() => navigate('/search')}
            className="text-blue-400 text-sm hover:text-blue-300 transition-colors"
          >
            View all →
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {bodyTypes.map(b => (
            <button
              key={b.name}
              onClick={() => navigate(`/search?body_type=${b.slug}`)}
              className="group relative bg-gray-900 hover:bg-gray-800 border border-gray-700 hover:border-blue-500 rounded-2xl p-5 text-left transition-all duration-200"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600/0 to-blue-600/0 group-hover:from-blue-600/10 group-hover:to-purple-600/5 transition-all duration-300 rounded-2xl" />
              <div className="relative flex items-center justify-between">
                <p className="text-white font-semibold text-base">
                  {b.name}
                </p>
                <span className="text-gray-500 group-hover:text-blue-400 group-hover:translate-x-1 transition-all duration-200">
                  →
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>


      {/* POPULAR BRANDS */}
      <section className="max-w-5xl mx-auto px-4 pb-16">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-white">Popular brands</h2>
          <p className="text-gray-400 text-sm mt-1">Shop by manufacturer</p>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
          {popularMakes.map(make => (
            <button
              key={make.name}
              onClick={() => navigate(`/search?make=${make.name}`)}
              className="group flex flex-col items-center gap-3 p-5 bg-white hover:bg-gray-100 border border-gray-200 hover:border-blue-400 rounded-2xl transition-all duration-200 hover:shadow-lg hover:shadow-blue-500/10"
            >
              <div className="w-14 h-14 flex items-center justify-center">
                <img
                  src={make.logo}
                  alt={make.name}
                  className="w-full h-full object-contain"
                  onError={e => {
                    (e.target as HTMLImageElement).style.display = 'none'
                  }}
                />
              </div>
              <p className="text-gray-600 group-hover:text-blue-600 text-xs font-semibold transition-colors tracking-wide uppercase">
                {make.name}
              </p>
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
            {/* This completely prevents the .map error */}
            {(Array.isArray(featured) ? featured : Array.isArray((featured as any)?.listings) ? (featured as any).listings : []).map((l: any) => (
              <CarCard key={l.id} listing={l} dark />
            ))}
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