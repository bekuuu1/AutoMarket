import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { listingsService } from '../services/listings'
import CarCard from '../components/common/CarCard'
import Spinner from '../components/common/Spinner'
import { useState } from 'react'

const popularMakes = ['BMW', 'Mercedes', 'Toyota', 'Ford', 'Audi', 'Honda', 'Tesla', 'Volkswagen']

export default function HomePage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const { data: featured, isLoading } = useQuery({
    queryKey: ['listings', 'featured'],
    queryFn: () => listingsService.search({ limit: 8, sort_by: 'created_at' }),
  })

  return (
    <main>
      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-700 to-blue-500 text-white py-20 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-4xl font-bold mb-3">Find your perfect car</h1>
          <p className="text-blue-100 mb-8">Thousands of verified listings worldwide</p>
          <div className="flex gap-2 bg-white rounded-xl p-2 shadow-lg">
            <input
              type="text"
              placeholder="Search make, model, keyword..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && navigate(`/search?q=${encodeURIComponent(query)}`)}
              className="flex-1 px-4 py-2 text-gray-800 focus:outline-none text-sm"
            />
            <button
              onClick={() => navigate(`/search?q=${encodeURIComponent(query)}`)}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
            >
              Search
            </button>
          </div>
        </div>
      </section>

      {/* Browse by make */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <h2 className="text-lg font-semibold mb-4">Browse by make</h2>
        <div className="flex flex-wrap gap-2">
          {popularMakes.map(make => (
            <button
              key={make}
              onClick={() => navigate(`/search?make=${make}`)}
              className="px-4 py-2 border border-gray-200 rounded-lg text-sm hover:border-blue-400 hover:text-blue-600 transition-colors"
            >
              {make}
            </button>
          ))}
        </div>
      </section>

      {/* Latest listings */}
      <section className="max-w-7xl mx-auto px-4 pb-16">
        <h2 className="text-lg font-semibold mb-4">Latest listings</h2>
        {isLoading ? (
          <div className="flex justify-center py-16"><Spinner /></div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {featured?.map((l: any) => <CarCard key={l.id} listing={l} />)}
          </div>
        )}
        <div className="text-center mt-8">
          <button
            onClick={() => navigate('/search')}
            className="px-6 py-2.5 border border-gray-300 rounded-lg text-sm hover:bg-gray-50"
          >
            View all listings →
          </button>
        </div>
      </section>
    </main>
  )
}