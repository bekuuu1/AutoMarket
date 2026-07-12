import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { listingsService } from '../services/listings'
import CarCard from '../components/common/CarCard'
import FilterSidebar from '../components/common/FilterSidebar'
import Spinner from '../components/common/Spinner'
import { useState, useEffect } from 'react'

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [filters, setFilters] = useState<Record<string, string>>({
    q:            searchParams.get('q')    ?? '',
    make:         searchParams.get('make') ?? '',
    min_price:    '',
    max_price:    '',
    min_year:     '',
    max_year:     '',
    fuel_type:    '',
    transmission: '',
    body_type:    '',
  })
  const [page, setPage] = useState(1)

  // Sync URL → filters
  useEffect(() => {
    setFilters(f => ({ ...f, q: searchParams.get('q') ?? '', make: searchParams.get('make') ?? '' }))
  }, [searchParams])

  const activeFilters = Object.fromEntries(
    Object.entries(filters).filter(([, v]) => v !== '')
  )

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['listings', activeFilters, page],
    queryFn: () => listingsService.search({ ...activeFilters, page, limit: 20 }),
    placeholderData: (prev) => prev,
  })

  function handleFilterChange(key: string, value: string) {
    setFilters(f => ({ ...f, [key]: value }))
    setPage(1)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 flex gap-8">
      <FilterSidebar filters={filters} onChange={handleFilterChange} />

      <div className="flex-1 min-w-0">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-500">
            {isLoading ? 'Searching...' : (
              <><span className="font-medium text-gray-800">{data?.length ?? 0}</span> results</>
            )}
          </p>
          <select
            className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none"
            onChange={e => handleFilterChange('sort_by', e.target.value)}
          >
            <option value="created_at">Newest first</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
        </div>

        {/* Results */}
        {isLoading ? (
          <div className="flex justify-center py-20"><Spinner size="lg" /></div>
        ) : data?.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p className="text-4xl mb-3">🔍</p>
            <p className="font-medium text-gray-600">No listings found</p>
            <p className="text-sm mt-1">Try adjusting your filters</p>
          </div>
        ) : (
          <div className={`grid grid-cols-2 lg:grid-cols-3 gap-4 ${isFetching ? 'opacity-70' : ''}`}>
            {data?.map((l: any) => <CarCard key={l.id} listing={l} />)}
          </div>
        )}

        {/* Pagination */}
        {data?.length === 20 && (
          <div className="flex justify-center gap-2 mt-8">
            <button
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
              className="px-4 py-2 border border-gray-200 rounded-lg text-sm disabled:opacity-40"
            >
              ← Prev
            </button>
            <span className="px-4 py-2 text-sm text-gray-500">Page {page}</span>
            <button
              onClick={() => setPage(p => p + 1)}
              className="px-4 py-2 border border-gray-200 rounded-lg text-sm"
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}