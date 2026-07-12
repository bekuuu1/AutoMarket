interface Filters {
  make?: string
  min_price?: string
  max_price?: string
  min_year?: string
  max_year?: string
  fuel_type?: string
  transmission?: string
  body_type?: string
  country?: string
  city?: string
}

interface Props {
  filters: Filters
  onChange: (key: string, value: string) => void
}

const fuelTypes     = ['petrol', 'diesel', 'electric', 'hybrid']
const transmissions = ['automatic', 'manual']
const bodyTypes     = ['sedan', 'suv', 'coupe', 'hatchback', 'convertible', 'wagon', 'truck']

export default function FilterSidebar({ filters, onChange }: Props) {
  return (
    <aside className="w-56 flex-shrink-0 space-y-5">

      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Make</p>
        <input
          type="text"
          placeholder="e.g. BMW, Toyota"
          value={filters.make ?? ''}
          onChange={e => onChange('make', e.target.value)}
          className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Price ($)</p>
        <div className="flex gap-2">
          <input type="number" placeholder="Min" value={filters.min_price ?? ''}
            onChange={e => onChange('min_price', e.target.value)}
            className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input type="number" placeholder="Max" value={filters.max_price ?? ''}
            onChange={e => onChange('max_price', e.target.value)}
            className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Year</p>
        <div className="flex gap-2">
          <input type="number" placeholder="From" value={filters.min_year ?? ''}
            onChange={e => onChange('min_year', e.target.value)}
            className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input type="number" placeholder="To" value={filters.max_year ?? ''}
            onChange={e => onChange('max_year', e.target.value)}
            className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Fuel type</p>
        <div className="space-y-1.5">
          {fuelTypes.map(f => (
            <label key={f} className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
              <input type="radio" name="fuel_type" value={f}
                checked={filters.fuel_type === f}
                onChange={e => onChange('fuel_type', e.target.value)}
                className="accent-blue-600"
              />
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </label>
          ))}
          <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer">
            <input type="radio" name="fuel_type" value=""
              checked={!filters.fuel_type}
              onChange={() => onChange('fuel_type', '')}
              className="accent-blue-600"
            />
            Any
          </label>
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Transmission</p>
        <div className="space-y-1.5">
          {transmissions.map(t => (
            <label key={t} className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
              <input type="radio" name="transmission" value={t}
                checked={filters.transmission === t}
                onChange={e => onChange('transmission', e.target.value)}
                className="accent-blue-600"
              />
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </label>
          ))}
          <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer">
            <input type="radio" name="transmission" value=""
              checked={!filters.transmission}
              onChange={() => onChange('transmission', '')}
              className="accent-blue-600"
            />
            Any
          </label>
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Body type</p>
        <div className="space-y-1.5">
          {bodyTypes.map(b => (
            <label key={b} className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
              <input type="radio" name="body_type" value={b}
                checked={filters.body_type === b}
                onChange={e => onChange('body_type', e.target.value)}
                className="accent-blue-600"
              />
              {b.charAt(0).toUpperCase() + b.slice(1)}
            </label>
          ))}
          <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer">
            <input type="radio" name="body_type" value=""
              checked={!filters.body_type}
              onChange={() => onChange('body_type', '')}
              className="accent-blue-600"
            />
            Any
          </label>
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Location</p>
        <input type="text" placeholder="Country" value={filters.country ?? ''}
          onChange={e => onChange('country', e.target.value)}
          className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 mb-2"
        />
        <input type="text" placeholder="City" value={filters.city ?? ''}
          onChange={e => onChange('city', e.target.value)}
          className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

    </aside>
  )
}