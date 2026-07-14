import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useCallback, useEffect, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import toast from 'react-hot-toast'
import { listingsService } from '../services/listings'
import Spinner from '../components/common/Spinner'

const schema = z.object({
  title: z.string().min(5, 'Title too short'),
  make: z.string().min(1, 'Required'),
  model: z.string().min(1, 'Required'),

  year: z.coerce
    .number()
    .min(1900)
    .max(new Date().getFullYear() + 1),

  mileage: z.coerce.number().min(0),

  price: z.coerce.number().min(1, 'Required'),

  fuel_type: z.string().optional(),
  transmission: z.string().optional(),
  body_type: z.string().optional(),

  color: z.string().optional(),

  engine_size: z.coerce.number().optional(),
  doors: z.coerce.number().optional(),

  city: z.string().optional(),
  country: z.string().optional(),

  description: z.string().optional(),
})


type Form = z.infer<typeof schema>


export default function EditListingPage() {

  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()


  const [existingPhotos, setExistingPhotos] = useState<string[]>([])
  const [newPhotos, setNewPhotos] = useState<File[]>([])
  const [newPreviews, setNewPreviews] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)



  const {
    data: listing,
    isLoading
  } = useQuery({

    queryKey: ['listing-edit', id],

    queryFn: () =>
      listingsService.getById(id!),

    enabled: !!id,

  })



  const {
    register,
    handleSubmit,
    reset,
    formState: {
      errors,
      isSubmitting
    }

  } = useForm<Form>({

    resolver: zodResolver(schema),

  })




  useEffect(() => {

    if (!listing) return


    reset({

      title: listing.title,

      make: listing.make,

      model: listing.model,

      year: listing.year,

      mileage: listing.mileage,

      price: listing.price,


      fuel_type:
        listing.fuel_type ?? '',


      transmission:
        listing.transmission ?? '',


      body_type:
        listing.body_type ?? '',


      color:
        listing.color ?? '',


      engine_size:
        listing.engine_size ?? undefined,


      doors:
        listing.doors ?? undefined,


      city:
        listing.city ?? '',


      country:
        listing.country ?? '',


      description:
        listing.description ?? '',

    })


    setExistingPhotos(
      listing.photo_urls ?? []
    )


  }, [listing, reset])





  const onDrop = useCallback(
    (files: File[]) => {


      const allowed =
        files.filter(file =>
          file.type.startsWith('image/')
        )


      setNewPhotos(prev =>
        [...prev, ...allowed].slice(0,20)
      )


      setNewPreviews(prev =>
        [
          ...prev,
          ...allowed.map(file =>
            URL.createObjectURL(file)
          )
        ].slice(0,20)
      )


    },[]
  )




  const {
    getRootProps,
    getInputProps,
    isDragActive

  } = useDropzone({

    onDrop,

    accept:{
      "image/*":[]
    },

    maxFiles:20

  })




  async function uploadNewPhotos(){

    if(newPhotos.length === 0)
      return []



    const urls =
      await listingsService.uploadPhotos(newPhotos)


    return urls

  }

  async function onSubmit(data: Form) {

    try {

      setUploading(true)


      const uploaded =
        await uploadNewPhotos()



      const finalPhotos = [
        ...existingPhotos,
        ...uploaded
      ]



      const cleaned = Object.fromEntries(

        Object.entries({

          ...data,

          photo_urls: finalPhotos

        })

        .map(([key,value]) => [

          key,

          value === ''
            ? null
            : value

        ])

      )



      await listingsService.update(
        id!,
        cleaned
      )


      toast.success(
        'Listing updated!'
      )


      navigate(
        `/listing/${listing.slug}`
      )


    } catch(err:any){

      toast.error(
        err.response?.data?.detail ??
        'Failed to update listing'
      )

    } finally {

      setUploading(false)

    }

  }





  function removeExistingPhoto(index:number){

    setExistingPhotos(prev =>
      prev.filter(
        (_,i)=> i !== index
      )
    )

  }




  function removeNewPhoto(index:number){

    setNewPhotos(prev =>
      prev.filter(
        (_,i)=>i !== index
      )
    )


    setNewPreviews(prev =>
      prev.filter(
        (_,i)=>i!==index
      )
    )

  }





  if(isLoading){

    return (

      <div className="min-h-screen bg-gray-950 flex justify-center items-center">

        <Spinner size="lg"/>

      </div>

    )

  }





  const inputClass =
    "w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-blue-500/50 transition-all"



  const labelClass =
    "block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1.5"






  const Field = ({
    label,
    name,
    type="text",
    options
  }:any)=> (

    <div>

      <label className={labelClass}>
        {label}
      </label>


      {

      options ? (

        <select
          {...register(name)}
          className={inputClass}
        >

          <option value="">
            Select...
          </option>


          {
            options.map(
              (o:string)=>(

                <option
                  key={o}
                  value={o}
                >
                  {
                    o.charAt(0)
                    .toUpperCase()
                    +
                    o.slice(1)
                  }
                </option>

              )
            )
          }

        </select>


      ):(

        <input
          {...register(name)}
          type={type}
          className={inputClass}
        />

      )

      }



      {
        errors[name as keyof Form] && (

          <p className="text-xs text-red-400 mt-1">

            {
              (errors[name as keyof Form] as any)
              ?.message
            }

          </p>

        )
      }


    </div>

  )






  return (

    <div className="min-h-screen bg-gray-950 text-white">


      <div className="max-w-2xl mx-auto px-4 py-12">


        {/* HEADER */}

        <div className="mb-10">

          <h1 className="text-3xl font-bold">

            Edit listing

          </h1>


          <p className="text-gray-500 text-sm mt-2">

            Update your vehicle information and attract more buyers.

          </p>


        </div>






        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-8"
        >



          {/* PHOTOS */}

          <div>


            <label className={labelClass}>
              Photos
            </label>



            <div
              {...getRootProps()}
              className={`
              border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all

              ${
                isDragActive
                ?
                "border-blue-500 bg-blue-500/10"
                :
                "border-white/10 bg-white/5 hover:border-white/20"
              }

              `}
            >


              <input {...getInputProps()}/>


              <div className="text-4xl mb-3">
                📸
              </div>


              <p className="text-gray-400 text-sm">

                {
                  isDragActive
                  ?
                  "Drop photos here..."
                  :
                  "Drag & drop or click to add photos"
                }

              </p>


              <p className="text-gray-600 text-xs mt-1">

                JPG PNG WEBP up to 20 images

              </p>


            </div>






            <div className="flex flex-wrap gap-3 mt-4">


              {
                existingPhotos.map(
                  (src,index)=>(

                  <div
                    key={src}
                    className="relative group"
                  >

                    <img

                      src={src}

                      className="w-24 h-24 rounded-xl object-cover border border-white/10"

                    />


                    <button

                      type="button"

                      onClick={() =>
                        removeExistingPhoto(index)
                      }

                      className="
                      absolute
                      -top-2
                      -right-2
                      w-6
                      h-6
                      rounded-full
                      bg-red-500
                      text-white
                      text-xs
                      "

                    >
                      ×

                    </button>


                  </div>

                  )
                )

              }




              {
                newPreviews.map(
                  (src,index)=>(

                  <div
                    key={src}
                    className="relative"
                  >

                    <img

                      src={src}

                      className="w-24 h-24 rounded-xl object-cover border border-blue-500/30"

                    />


                    <button

                      type="button"

                      onClick={() =>
                        removeNewPhoto(index)
                      }

                      className="
                      absolute
                      -top-2
                      -right-2
                      w-6
                      h-6
                      rounded-full
                      bg-red-500
                      text-white
                      text-xs
                      "

                    >
                      ×

                    </button>


                  </div>

                  )
                )
              }


            </div>


          </div>

          {/* BASIC */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">


            <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">

              Basic information

            </h2>


            <Field
              label="Listing title"
              name="title"
            />



            <div className="grid grid-cols-2 gap-4">


              <Field label="Make" name="make"/>

              <Field label="Model" name="model"/>

              <Field label="Year" name="year" type="number"/>

              <Field label="Mileage" name="mileage" type="number"/>

              <Field label="Price ($)" name="price" type="number"/>

              <Field label="Color" name="color"/>
            </div>
          </div>
          {/* SPECS */}

          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">

            <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">
              Specifications
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <Field
                label="Fuel type"
                name="fuel_type"
                options={[
                  "petrol",
                  "diesel",
                  "electric",
                  "hybrid",
                  "other"
                ]}
              />
              <Field
                label="Transmission"
                name="transmission"
                options={[
                  "automatic",
                  "manual"
                ]}
              />
              <Field
                label="Body type"
                name="body_type"
                options={[
                  "sedan",
                  "suv",
                  "coupe",
                  "hatchback",
                  "convertible",
                  "wagon",
                  "truck",
                  "van"
                ]}
              />
              <Field
                label="Engine size"
                name="engine_size"
                type="number"
              />
              <Field
                label="Doors"
                name="doors"
                type="number"
              />
            </div>
          </div>
          {/* LOCATION */}

          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">
              Location
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <Field label="City" name="city"/>
              <Field label="Country" name="country"/>
            </div>
          </div>

          {/* DESCRIPTION */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">

            <label className={labelClass}>
              Description
            </label>

            <textarea
              {...register("description")}
              rows={5}
              className={
                inputClass + 
                " resize-none"
              }
            />
          </div>

          {/* BUTTONS */}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={
                isSubmitting ||
                uploading
              }

              className="
              flex-1
              bg-blue-600
              hover:bg-blue-500
              disabled:opacity-50
              py-4
              rounded-2xl
              font-semibold
              transition-colors
              "
            >
              {
                uploading
                ?
                "Uploading photos..."
                :
                isSubmitting
                ?
                "Saving..."
                :
                "💾 Save Changes"
              }
            </button>
            <button

              type="button"

              onClick={() =>
                navigate(-1)
              }

              className="
              px-6
              border
              border-white/10
              rounded-2xl
              text-gray-400
              hover:text-white
              "
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )

}