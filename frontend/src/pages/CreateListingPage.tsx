import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate } from 'react-router-dom'
import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { listingsService } from '../services/listings'
import toast from 'react-hot-toast'

const schema = z.object({
  title:        z.string().min(5, 'Title too short'),
  make:         z.string().min(1, 'Required'),
  model:        z.string().min(1, 'Required'),
  year:         z.coerce.number().min(1900).max(new Date().getFullYear() + 1),
  mileage:      z.coerce.number().min(0),
  price:        z.coerce.number().min(1, 'Required'),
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

export default function CreateListingPage() {
  const navigate = useNavigate()
  const [photos, setPhotos]       = useState<File[]>([])
  const [previews, setPreviews]   = useState<string[]>([])
  const [uploading, setUploading] = useState(false)

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Form>({
    resolver: zodResolver(schema),
  })

  const onDrop = useCallback((accepted: File[]) => {
    setPhotos(p => [...p, ...accepted].slice(0, 20))
    setPreviews(p => [...p, ...accepted.map(f => URL.createObjectURL(f))].slice(0, 20))
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'image/*': [] }, maxFiles: 20,
  })

 async function onSubmit(data: Form) {
  try {
    setUploading(true)
    let photo_urls: string[] = []

    if (photos.length > 0) {
      const token = localStorage.getItem('auth_token')
      const form = new FormData()
      photos.forEach(f => form.append('files', f))
      
      const uploadRes = await fetch('/api/media/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: form
      })
      
      if (uploadRes.ok) {
        photo_urls = await uploadRes.json()
      }
    }

    // Clean empty strings → null so backend doesn't reject them
    const cleaned = Object.fromEntries(
      Object.entries({ ...data, photo_urls }).map(([k, v]) => [k, v === '' ? null : v])
    )

    const listing = await listingsService.create(cleaned)
    toast.success('Listing created!')
    navigate(`/listing/${listing.slug}`)
  } catch (err: any) {
    console.error('Error:', err.response?.data)
    const detail = err.response?.data?.detail
    if (Array.isArray(detail)) {
      toast.error(detail[0]?.msg ?? 'Validation error')
    } else {
      toast.error(detail ?? 'Failed to create listing')
    }
  } finally {
    setUploading(false)
  }
}

  const Field = ({ label, name, type = 'text', options }: any) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {options ? (
        <select
          {...register(name)}
          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Select...</option>
          {options.map((o: string) => <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>)}
        </select>
      ) : (
        <input
          {...register(name)}
          type={type}
          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      )}
      {errors[name as keyof Form] && (
        <p className="text-xs text-red-500 mt-1">{(errors[name as keyof Form] as any)?.message}</p>
      )}
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">List your car</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

        {/* Photos */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Photos (up to 20)</label>
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
              isDragActive ? 'border-blue-400 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <input {...getInputProps()} />
            <p className="text-sm text-gray-500">
              {isDragActive ? 'Drop photos here...' : 'Drag & drop photos, or click to select'}
            </p>
          </div>
          {previews.length > 0 && (
            <div className="flex gap-2 mt-3 flex-wrap">
              {previews.map((src, i) => (
                <div key={i} className="relative">
                  <img src={src} alt="" className="w-20 h-20 object-cover rounded-lg" />
                  <button
                    type="button"
                    onClick={() => {
                      setPhotos(p => p.filter((_, j) => j !== i))
                      setPreviews(p => p.filter((_, j) => j !== i))
                    }}
                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center"
                  >×</button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Basic info */}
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

        {/* Specs */}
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

        {/* Location */}
        <div className="space-y-4">
          <h2 className="font-semibold text-gray-800">Location</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="City" name="city" />
            <Field label="Country" name="country" />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            {...register('description')}
            rows={5}
            placeholder="Describe your car — history, condition, features, reason for selling..."
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting || uploading}
          className="w-full bg-blue-600 text-white py-3 rounded-xl font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {uploading ? 'Uploading photos...' : isSubmitting ? 'Publishing...' : 'Publish listing'}
        </button>
      </form>
    </div>
  )
}