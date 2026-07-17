import { useSearchParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { listingsService } from '../services/listings'
import CarCard from '../components/common/CarCard'
import Spinner from '../components/common/Spinner'
import { useState, useEffect } from 'react'
import { useTheme } from '../hooks/useTheme'


const fuelTypes     = ['petrol', 'diesel', 'electric', 'hybrid']
const transmissions = ['automatic', 'manual']
const bodyTypes     = ['sedan', 'suv', 'coupe', 'hatchback', 'convertible', 'wagon', 'truck']

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { isDark, bg, card, text, subtext } = useTheme()

  const [filters, setFilters] = useState<Record<string, string>>({
    q:            searchParams.get('q')            ?? '',
    make:         searchParams.get('make')         ?? '',
    min_price:    searchParams.get('min_price')    ?? '',
    max_price:    searchParams.get('max_price')    ?? '',
    min_year:     searchParams.get('min_year')     ?? '',
    max_year:     searchParams.get('max_year')     ?? '',
    fuel_type:    searchParams.get('fuel_type')    ?? '',
    transmission: searchParams.get('transmission') ?? '',
    body_type:    searchParams.get('body_type')    ?? '',
    country:      searchParams.get('country')      ?? '',
    city:         searchParams.get('city')         ?? '',
  })

  const [page, setPage]     = useState(1)
  const [sortBy, setSortBy] = useState('created_at')
  const [sidebarOpen, setSidebarOpen] = useState(true)

  useEffect(() => {
    setFilters(f => ({
      ...f,
      q:         searchParams.get('q')         ?? '',
      make:      searchParams.get('make')      ?? '',
      body_type: searchParams.get('body_type') ?? '',
    }))
    setPage(1)
  }, [searchParams])

  const activeFilters = Object.fromEntries(
    Object.entries(filters).filter(([, v]) => v !== '')
  )

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['listings', activeFilters, page, sortBy],
    queryFn: () => listingsService.search({
      ...activeFilters,
      page,
      limit: 20,
      sort_by:    sortBy === 'price_asc' || sortBy === 'price_desc' ? 'price' : 'created_at',
      sort_order: sortBy === 'price_asc' ? 'asc' : 'desc',
    }),
    placeholderData: (prev) => prev,
  })

  function handleFilterChange(key: string, value: string) {
    const updated = { ...filters, [key]: value }
    setFilters(updated)
    setPage(1)
    const params: Record<string, string> = {}
    Object.entries(updated).forEach(([k, v]) => { if (v) params[k] = v })
    setSearchParams(params)
  }

  function clearAll() {
    const empty = Object.fromEntries(Object.keys(filters).map(k => [k, '']))
    setFilters(empty)
    setSearchParams({})
    setPage(1)
  }

  const activeCount = Object.values(filters).filter(v => v !== '').length

  return (
  <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-white transition-colors duration-300">

      {/* Top search bar */}
      <div className="border-b border-white/10 bg-gray-900/50 backdrop-blur-md sticky top-14 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex gap-3 items-center">
          <div className="flex-1 flex gap-2 bg-white/5 border border-white/10 rounded-xl p-1.5">
            <input
              type="text"
              placeholder="Search make, model, keyword..."
              value={filters.q}
              onChange={e => handleFilterChange('q', e.target.value)}
              className="flex-1 px-3 py-1.5 bg-transparent text-white placeholder-gray-500 focus:outline-none text-sm"
            />
            <button
              onClick={() => handleFilterChange('q', filters.q)}
              className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-1.5 rounded-lg text-sm font-medium transition-colors"
            >
              Search
            </button>
          </div>
          <button
            onClick={() => setSidebarOpen(s => !s)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm transition-all ${
              sidebarOpen
                ? 'bg-blue-600/20 border-blue-500/40 text-blue-400'
                : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
            }`}
          >
            ⚙️ Filters {activeCount > 0 && <span className="bg-blue-600 text-white text-xs px-1.5 py-0.5 rounded-full">{activeCount}</span>}
          </button>
          {activeCount > 0 && (
            <button onClick={clearAll} className="text-sm text-gray-500 hover:text-red-400 transition-colors">
              Clear all
            </button>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 flex gap-6">

        {/* Sidebar */}
        {sidebarOpen && (
          <aside className="w-56 flex-shrink-0 space-y-6">

            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Make</p>
              <input
                type="text"
                placeholder="e.g. BMW, Toyota"
                value={filters.make}
                onChange={e => handleFilterChange('make', e.target.value)}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50"
              />
            </div>

            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Price ($)</p>
              <div className="flex gap-2">
                <input type="number" placeholder="Min" value={filters.min_price}
                  onChange={e => handleFilterChange('min_price', e.target.value)}
                  className="w-full px-2 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50"
                />
                <input type="number" placeholder="Max" value={filters.max_price}
                  onChange={e => handleFilterChange('max_price', e.target.value)}
                  className="w-full px-2 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50"
                />
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Year</p>
              <div className="flex gap-2">
                <input type="number" placeholder="From" value={filters.min_year}
                  onChange={e => handleFilterChange('min_year', e.target.value)}
                  className="w-full px-2 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50"
                />
                <input type="number" placeholder="To" value={filters.max_year}
                  onChange={e => handleFilterChange('max_year', e.target.value)}
                  className="w-full px-2 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50"
                />
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Fuel type</p>
              <div className="space-y-2">
                {fuelTypes.map(f => (
                  <label key={f} className="flex items-center gap-2 cursor-pointer group">
                    <input type="radio" name="fuel_type" value={f}
                      checked={filters.fuel_type === f}
                      onChange={e => handleFilterChange('fuel_type', e.target.value)}
                      className="accent-blue-500"
                    />
                    <span className="text-sm text-gray-400 group-hover:text-white transition-colors capitalize">{f}</span>
                  </label>
                ))}
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input type="radio" name="fuel_type" value=""
                    checked={!filters.fuel_type}
                    onChange={() => handleFilterChange('fuel_type', '')}
                    className="accent-blue-500"
                  />
                  <span className="text-sm text-gray-500 group-hover:text-gray-300 transition-colors">Any</span>
                </label>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Transmission</p>
              <div className="space-y-2">
                {transmissions.map(t => (
                  <label key={t} className="flex items-center gap-2 cursor-pointer group">
                    <input type="radio" name="transmission" value={t}
                      checked={filters.transmission === t}
                      onChange={e => handleFilterChange('transmission', e.target.value)}
                      className="accent-blue-500"
                    />
                    <span className="text-sm text-gray-400 group-hover:text-white transition-colors capitalize">{t}</span>
                  </label>
                ))}
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input type="radio" name="transmission" value=""
                    checked={!filters.transmission}
                    onChange={() => handleFilterChange('transmission', '')}
                    className="accent-blue-500"
                  />
                  <span className="text-sm text-gray-500 group-hover:text-gray-300 transition-colors">Any</span>
                </label>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Body type</p>
              <div className="space-y-2">
                {bodyTypes.map(b => (
                  <label key={b} className="flex items-center gap-2 cursor-pointer group">
                    <input type="radio" name="body_type" value={b}
                      checked={filters.body_type === b}
                      onChange={e => handleFilterChange('body_type', e.target.value)}
                      className="accent-blue-500"
                    />
                    <span className="text-sm text-gray-400 group-hover:text-white transition-colors capitalize">{b}</span>
                  </label>
                ))}
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input type="radio" name="body_type" value=""
                    checked={!filters.body_type}
                    onChange={() => handleFilterChange('body_type', '')}
                    className="accent-blue-500"
                  />
                  <span className="text-sm text-gray-500 group-hover:text-gray-300 transition-colors">Any</span>
                </label>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Location</p>
              <input type="text" placeholder="Country" value={filters.country}
                onChange={e => handleFilterChange('country', e.target.value)}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50 mb-2"
              />
              <input type="text" placeholder="City" value={filters.city}
                onChange={e => handleFilterChange('city', e.target.value)}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50"
              />
            </div>

          </aside>
        )}

        {/* Mobile filters overlay */}
        {sidebarOpen && (
          <div className="md:hidden fixed top-0 left-0 right-0 bottom-0 w-screen h-screen z-50 bg-gray-950 overflow-y-auto">
            <div className="px-5 py-6 min-h-full">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-white font-semibold text-lg">Filters</h2>
                <button onClick={() => setSidebarOpen(false)} className="text-gray-400 hover:text-white text-2xl">✕</button>
              </div>

              <div className="space-y-6">
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Make</p>
                  <input type="text" placeholder="e.g. BMW, Toyota" value={filters.make}
                    onChange={e => handleFilterChange('make', e.target.value)}
                    className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50"
                  />
                </div>

                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Price ($)</p>
                  <div className="flex gap-2">
                    <input type="number" placeholder="Min" value={filters.min_price}
                      onChange={e => handleFilterChange('min_price', e.target.value)}
                      className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50"
                    />
                    <input type="number" placeholder="Max" value={filters.max_price}
                      onChange={e => handleFilterChange('max_price', e.target.value)}
                      className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50"
                    />
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Year</p>
                  <div className="flex gap-2">
                    <input type="number" placeholder="From" value={filters.min_year}
                      onChange={e => handleFilterChange('min_year', e.target.value)}
                      className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50"
                    />
                    <input type="number" placeholder="To" value={filters.max_year}
                      onChange={e => handleFilterChange('max_year', e.target.value)}
                      className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50"
                    />
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Fuel type</p>
                  <div className="grid grid-cols-2 gap-2">
                    {['petrol', 'diesel', 'electric', 'hybrid'].map(f => (
                      <button key={f}
                        onClick={() => handleFilterChange('fuel_type', filters.fuel_type === f ? '' : f)}
                        className={`py-2.5 rounded-xl text-sm capitalize transition-all ${
                          filters.fuel_type === f
                            ? 'bg-blue-600 text-white border border-blue-500'
                            : 'bg-white/5 border border-white/10 text-gray-400 hover:text-white'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Transmission</p>
                  <div className="grid grid-cols-2 gap-2">
                    {['automatic', 'manual'].map(t => (
                      <button key={t}
                        onClick={() => handleFilterChange('transmission', filters.transmission === t ? '' : t)}
                        className={`py-2.5 rounded-xl text-sm capitalize transition-all ${
                          filters.transmission === t
                            ? 'bg-blue-600 text-white border border-blue-500'
                            : 'bg-white/5 border border-white/10 text-gray-400 hover:text-white'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Body type</p>
                  <div className="grid grid-cols-2 gap-2">
                    {['sedan', 'suv', 'coupe', 'hatchback', 'convertible', 'wagon', 'truck'].map(b => (
                      <button key={b}
                        onClick={() => handleFilterChange('body_type', filters.body_type === b ? '' : b)}
                        className={`py-2.5 rounded-xl text-sm capitalize transition-all ${
                          filters.body_type === b
                            ? 'bg-blue-600 text-white border border-blue-500'
                            : 'bg-white/5 border border-white/10 text-gray-400 hover:text-white'
                        }`}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Location</p>
                  <input type="text" placeholder="Country" value={filters.country}
                    onChange={e => handleFilterChange('country', e.target.value)}
                    className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50 mb-2"
                  />
                  <input type="text" placeholder="City" value={filters.city}
                    onChange={e => handleFilterChange('city', e.target.value)}
                    className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50"
                  />
                </div>
              </div>

              <button
                onClick={() => setSidebarOpen(false)}
                className="w-full mt-8 bg-blue-600 hover:bg-blue-500 text-white py-4 rounded-2xl font-semibold transition-colors"
              >
                Show {data?.length ?? 0} results
              </button>
            </div>
          </div>
        )}

        {/* Results */}
        <div className="flex-1 min-w-0">

          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-white font-medium">
                {isLoading ? 'Searching...' : <><span className="text-blue-400">{Array.isArray(data) ? data.length : 0}</span> results</>}
              </p>
              {activeCount > 0 && (
                <div className="flex gap-2 flex-wrap mt-2">
                  {Object.entries(filters).map(([key, value]) => {
                    if (!value) return null
                    return (
                      <span key={key} className="flex items-center gap-1 px-2 py-0.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs rounded-full">
                        {value}
                        <button onClick={() => handleFilterChange(key, '')} className="hover:text-white ml-0.5">×</button>
                      </span>
                    )
                  })}
                </div>
              )}
            </div>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="text-sm bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-gray-300 focus:outline-none focus:border-blue-500/50"
            >
              <option value="created_at">Newest first</option>
              <option value="price_asc">Price: low → high</option>
              <option value="price_desc">Price: high → low</option>
            </select>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-20"><Spinner size="lg" /></div>
          ) : (!Array.isArray(data) || data.length === 0) ? (
            <div className="text-center py-20">
              <p className="text-5xl mb-4">🔍</p>
              <p className="text-white font-medium text-lg">No listings found</p>
              <p className="text-gray-500 text-sm mt-2">Try adjusting your filters</p>
              <button onClick={clearAll} className="mt-6 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm rounded-xl transition-colors">
                Clear all filters
              </button>
            </div>
          ) : (
            <div className={`grid grid-cols-2 lg:grid-cols-3 gap-4 ${isFetching ? 'opacity-60' : ''}`}>
              {/* Fully guarded map loop */}
              {data.map((l: any) => (
                <CarCard key={l.id} listing={l} dark />
              ))}
            </div>
          )}

          {/* Pagination */}
          {((Array.isArray(data) && data.length === 20) || page > 1) && (
            <div className="flex justify-center gap-3 mt-10">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
                className="px-5 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-400 disabled:opacity-30 hover:border-blue-500/40 hover:text-white transition-all">
                ← Prev
              </button>
              <span className="px-5 py-2 text-sm text-gray-500">Page {page}</span>
              <button disabled={!Array.isArray(data) || data.length < 20} onClick={() => setPage(p => p + 1)}
                className="px-5 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-400 disabled:opacity-30 hover:border-blue-500/40 hover:text-white transition-all">
                Next →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}