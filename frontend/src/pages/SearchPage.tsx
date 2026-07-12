import { useSearchParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { listingsService } from '../services/listings'
import CarCard from '../components/common/CarCard'
import FilterSidebar from '../components/common/FilterSidebar'
import Spinner from '../components/common/Spinner'
import { useState, useEffect } from 'react'

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const [filters, setFilters] = useState<Record<string, string>>({
    q:            searchParams.get('q')    ?? '',
    make:         searchParams.get('make') ?? '',
    min_price:    searchParams.get('min_price') ?? '',
    max_price:    searchParams.get('max_price') ?? '',
    min_year:     searchParams.get('min_year') ?? '',
    max_year:     searchParams.get('max_year') ?? '',
    fuel_type:    searchParams.get('fuel_type') ?? '',
    transmission: searchParams.get('transmission') ?? '',
    body_type:    searchParams.get('body_type') ?? '',
    country:      searchParams.get('country') ?? '',
    city:         searchParams.get('city') ?? '',
  })

  const [page, setPage] = useState(1)
  const [sortBy, setSortBy] = useState('created_at')

  useEffect(() => {
    setFilters(f => ({
      ...f,
      q:    searchParams.get('q')    ?? '',
      make: searchParams.get('make') ?? '',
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
  sort_by: sortBy === 'price_asc' ? 'price' : sortBy === 'price_desc' ? 'price' : 'created_at',
  sort_order: sortBy === 'price_asc' ? 'asc' : sortBy === 'price_desc' ? 'desc' : 'desc',
  }),
    placeholderData: (prev) => prev,
  })

  function handleFilterChange(key: string, value: string) {
    const updated = { ...filters, [key]: value }
    setFilters(updated)
    setPage(1)

    // Sync to URL
    const params: Record<string, string> = {}
    Object.entries(updated).forEach(([k, v]) => { if (v) params[k] = v })
    setSearchParams(params)
  }

  function clearAllFilters() {
    const empty = Object.fromEntries(Object.keys(filters).map(k => [k, '']))
    setFilters(empty)
    setSearchParams({})
    setPage(1)
  }

  const activeFilterCount = Object.values(filters).filter(v => v !== '').length

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">

      {/* Search bar */}
      <div className="flex gap-2 mb-6">
        <input
          type="text"
          placeholder="Search make, model, keyword..."
          value={filters.q}
          onChange={e => handleFilterChange('q', e.target.value)}
          className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {activeFilterCount > 0 && (
          <button
            onClick={clearAllFilters}
            className="px-4 py-2.5 text-sm border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-600"
          >
            Clear all ({activeFilterCount})
          </button>
        )}
      </div>

      <div className="flex gap-6">
        <FilterSidebar filters={filters} onChange={handleFilterChange} />

        <div className="flex-1 min-w-0">
          {/* Results header */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-500">
              {isLoading ? 'Searching...' : (
                <><span className="font-medium text-gray-800">{data?.length ?? 0}</span> results</>
              )}
            </p>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none"
            >
              <option value="created_at">Newest first</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
            </select>
          </div>

          {/* Active filter pills */}
          {activeFilterCount > 0 && (
            <div className="flex gap-2 flex-wrap mb-4">
              {Object.entries(filters).map(([key, value]) => {
                if (!value) return null
                const labels: Record<string, string> = {
                  q: 'Search', make: 'Make', min_price: 'Min $',
                  max_price: 'Max $', min_year: 'From', max_year: 'To',
                  fuel_type: 'Fuel', transmission: 'Transmission',
                  body_type: 'Body', country: 'Country', city: 'City'
                }
                return (
                  <span
                    key={key}
                    className="flex items-center gap-1 px-3 py-1 bg-blue-50 text-blue-700 text-xs rounded-full"
                  >
                    {labels[key]}: {value}
                    <button
                      onClick={() => handleFilterChange(key, '')}
                      className="ml-1 hover:text-blue-900 font-bold"
                    >×</button>
                  </span>
                )
              })}
            </div>
          )}

          {/* Results grid */}
          {isLoading ? (
            <div className="flex justify-center py-20"><Spinner size="lg" /></div>
          ) : data?.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <p className="text-4xl mb-3">🔍</p>
              <p className="font-medium text-gray-600">No listings found</p>
              <p className="text-sm mt-1">Try adjusting your filters</p>
              <button
                onClick={clearAllFilters}
                className="mt-4 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className={`grid grid-cols-2 lg:grid-cols-3 gap-4 ${isFetching ? 'opacity-70' : ''}`}>
              {data?.map((l: any) => <CarCard key={l.id} listing={l} />)}
            </div>
          )}

          {/* Pagination */}
          {(data?.length === 20 || page > 1) && (
            <div className="flex justify-center gap-2 mt-8">
              <button
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
                className="px-4 py-2 border border-gray-200 rounded-lg text-sm disabled:opacity-40 hover:bg-gray-50"
              >
                ← Prev
              </button>
              <span className="px-4 py-2 text-sm text-gray-500">Page {page}</span>
              <button
                disabled={data?.length < 20}
                onClick={() => setPage(p => p + 1)}
                className="px-4 py-2 border border-gray-200 rounded-lg text-sm disabled:opacity-40 hover:bg-gray-50"
              >
                Next →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}