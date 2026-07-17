import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate } from 'react-router-dom'
import { useCallback, useState, useEffect } from 'react'
import { useDropzone } from 'react-dropzone'
import { listingsService } from '../services/listings'
import toast from 'react-hot-toast'

const schema = z.object({
  title:        z.string().min(5, 'Title too short'),
  make:         z.string().min(1, 'Required'),
  model:        z.string().min(1, 'Required'),
  year:         z.coerce.number().min(1900).refine((val) => val <= new Date().getFullYear() + 1, {
                  message: 'Invalid model year',
                }),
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

  // Cleanup preview memory leaks on unmount
  useEffect(() => {
    return () => {
      previews.forEach(url => URL.revokeObjectURL(url))
    }
  }, [previews])

  const onDrop = useCallback((accepted: File[]) => {
    const allowed = accepted.filter(file => file.type.startsWith('image/'))
    
    setPhotos(p => [...p, ...allowed].slice(0, 20))
    setPreviews(p => [...p, ...allowed.map(f => URL.createObjectURL(f))].slice(0, 20))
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
        const res = await fetch('/api/media/upload', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` },
          body: form
        })
        if (res.ok) photo_urls = await res.json()
      }

      const cleaned = Object.fromEntries(
        Object.entries({ ...data, photo_urls }).map(([k, v]) => [k, v === '' ? null : v])
      )
      const listing = await listingsService.create(cleaned)
      toast.success('Listing published!')
      navigate(`/listing/${listing?.slug}`)
    } catch (err: any) {
      toast.error(err.response?.data?.detail ?? 'Failed to create listing')
    } finally {
      setUploading(false)
    }
  }

  const inputClass = "w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-blue-500/50 transition-all"
  const labelClass = "block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1.5"

  const Field = ({ label, name, type = 'text', options }: any) => (
    <div>
      <label className={labelClass}>{label}</label>
      {options ? (
        <select {...register(name)} className={inputClass + " appearance-none"}>
          <option value="">Select...</option>
          {options.map((o: string) => <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>)}
        </select>
      ) : (
        <input {...register(name)} type={type} className={inputClass} />
      )}
      {errors[name as keyof Form] && (
        <p className="text-xs text-red-400 mt-1">{(errors[name as keyof Form] as any)?.message}</p>
      )}
    </div>
  )

  const previewList = Array.isArray(previews) ? previews : []

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-white transition-colors duration-300">
      <div className="max-w-2xl mx-auto px-4 py-12">

        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-white">List your car</h1>
          <p className="text-gray-500 text-sm mt-2">Reach millions of buyers worldwide for free</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">

          {/* Photos */}
          <div>
            <label className={labelClass}>Photos (up to 20)</label>
            <div {...getRootProps()}
              className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${
                isDragActive
                  ? 'border-blue-500 bg-blue-500/10'
                  : 'border-white/10 hover:border-white/20 bg-white/2'
              }`}>
              <input {...getInputProps()} />
              <div className="text-4xl mb-3">📸</div>
              <p className="text-gray-400 text-sm">
                {isDragActive ? 'Drop photos here...' : 'Drag & drop photos, or click to select'}
              </p>
              <p className="text-gray-600 text-xs mt-1">JPG, PNG, WEBP up to 20 files</p>
            </div>
            
            {previewList.length > 0 && (
              <div className="flex gap-2 mt-3 flex-wrap">
                {previewList.map((src, i) => (
                  <div key={i} className="relative group">
                    <img src={src} alt="" className="w-20 h-20 object-cover rounded-xl border border-white/10" />
                    <button type="button"
                      onClick={() => {
                        if (previews[i]) URL.revokeObjectURL(previews[i]) // Clear garbage collection references
                        setPhotos(p => p.filter((_, j) => j !== i))
                        setPreviews(p => p.filter((_, j) => j !== i))
                      }}
                      className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Basic info */}
          <div className="bg-white/3 border border-white/10 rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Basic information</h2>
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
          <div className="bg-white/3 border border-white/10 rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Specifications</h2>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Fuel type" name="fuel_type" options={['petrol','diesel','electric','hybrid','other']} />
              <Field label="Transmission" name="transmission" options={['automatic','manual']} />
              <Field label="Body type" name="body_type" options={['sedan','suv','coupe','hatchback','convertible','wagon','truck','van']} />
              <Field label="Engine size (L)" name="engine_size" type="number" />
              <Field label="Doors" name="doors" type="number" />
            </div>
          </div>

          {/* Location */}
          <div className="bg-white/3 border border-white/10 rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Location</h2>
            <div className="grid grid-cols-2 gap-4">
              <Field label="City" name="city" />
              <Field label="Country" name="country" />
            </div>
          </div>

          {/* Description */}
          <div className="bg-white/3 border border-white/10 rounded-2xl p-6">
            <label className={labelClass}>Description</label>
            <textarea {...register('description')} rows={5} placeholder="Describe your car — history, condition, features, reason for selling..."
              className={inputClass + " resize-none"} />
          </div>

          <button type="submit" disabled={isSubmitting || uploading}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white py-4 rounded-2xl font-semibold text-sm transition-colors">
            {uploading ? 'Uploading photos...' : isSubmitting ? 'Publishing...' : '🚀 Publish listing'}
          </button>
        </form>
      </div>
    </div>
  )
}