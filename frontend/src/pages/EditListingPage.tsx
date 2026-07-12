import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { listingsService } from '../services/listings'
import toast from 'react-hot-toast'
import Spinner from '../components/common/Spinner'
import { useEffect } from 'react'

const schema = z.object({
  title:        z.string().min(5),
  make:         z.string().min(1),
  model:        z.string().min(1),
  year:         z.coerce.number().min(1900),
  mileage:      z.coerce.number().min(0),
  price:        z.coerce.number().min(1),
  fuel_type:    z.string().optional(),
  transmission: z.string().optional(),
  body_type:    z.string().optional(),
  color:        z.string().optional(),
  engine_size:  z.coerce.number().optional(),
  doors:        z.coerce.number().optional(),
  city:         z.string().optional(),
  country:      z.string().optional(),
  description:  z.string().optional(),
})
type Form = z.infer<typeof schema>

export default function EditListingPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: listing, isLoading } = useQuery({
    queryKey: ['listing-edit', id],
    queryFn: () => listingsService.getById(id!),
    enabled: !!id,
  })

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Form>({
    resolver: zodResolver(schema),
  })

  useEffect(() => {
    if (listing) {
      reset({
        title:        listing.title,
        make:         listing.make,
        model:        listing.model,
        year:         listing.year,
        mileage:      listing.mileage,
        price:        listing.price,
        fuel_type:    listing.fuel_type ?? '',
        transmission: listing.transmission ?? '',
        body_type:    listing.body_type ?? '',
        color:        listing.color ?? '',
        engine_size:  listing.engine_size ?? undefined,
        doors:        listing.doors ?? undefined,
        city:         listing.city ?? '',
        country:      listing.country ?? '',
        description:  listing.description ?? '',
      })
    }
  }, [listing, reset])

  async function onSubmit(data: Form) {
    try {
      const cleaned = Object.fromEntries(
        Object.entries(data).map(([k, v]) => [k, v === '' ? null : v])
      )
      await listingsService.update(id!, cleaned)
      toast.success('Listing updated!')
      navigate(`/listing/${listing.slug}`)
    } catch (err: any) {
      toast.error(err.response?.data?.detail ?? 'Failed to update')
    }
  }

  if (isLoading) return <div className="flex justify-center py-32"><Spinner size="lg" /></div>

  const Field = ({ label, name, type = 'text', options }: any) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {options ? (
        <select {...register(name)}
          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">Select...</option>
          {options.map((o: string) => <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>)}
        </select>
      ) : (
        <input {...register(name)} type={type}
          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
      )}
      {errors[name as keyof Form] && (
        <p className="text-xs text-red-500 mt-1">{(errors[name as keyof Form] as any)?.message}</p>
      )}
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Edit listing</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="space-y-4">
          <h2 className="font-semibold text-gray-800">Basic information</h2>
          <Field label="Listing title" name="title" />
          <div className="grid grid-cols-2 gap-4">
            <Field label="Make" name="make" />
            <Field label="Model" name="model" />
            <Field label="Year" name="year" type="number" />
            <Field label="Mileage (mi)" name="mileage" type="number" />
            <Field label="Price ($)" name="price" type="number" />
            <Field label="Color" name="color" />
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="font-semibold text-gray-800">Specifications</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Fuel type" name="fuel_type" options={['petrol','diesel','electric','hybrid','other']} />
            <Field label="Transmission" name="transmission" options={['automatic','manual']} />
            <Field label="Body type" name="body_type" options={['sedan','suv','coupe','hatchback','convertible','wagon','truck','van']} />
            <Field label="Engine size (L)" name="engine_size" type="number" />
            <Field label="Doors" name="doors" type="number" />
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="font-semibold text-gray-800">Location</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="City" name="city" />
            <Field label="Country" name="country" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea {...register('description')} rows={5}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={isSubmitting}
            className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-medium hover:bg-blue-700 disabled:opacity-50">
            {isSubmitting ? 'Saving...' : 'Save changes'}
          </button>
          <button type="button" onClick={() => navigate(-1)}
            className="px-6 py-3 border border-gray-200 rounded-xl text-sm hover:bg-gray-50">
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}