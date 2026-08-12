'use client'

import axios from 'axios'
import Image from 'next/image'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useContext, useEffect, useRef, useState } from 'react'
import { HiArrowLeft, HiCamera, HiCheckCircle } from 'react-icons/hi2'
import { type User, userDataContext } from '@/context/UserContext'

function Page() {
  const data = useContext(userDataContext)
  if (!data?.user) return <main className='app-shell grid min-h-screen place-items-center px-4'><div className='panel flex items-center gap-3 px-6 py-5 text-slate-600'><span className='loading-dot' />Loading your profile…</div></main>
  return <ProfileEditor key={`${data.user.email}-${data.user.name}-${data.user.image}`} user={data.user} setUser={data.setUser} />
}

function ProfileEditor({ user, setUser }: { user: User; setUser: React.Dispatch<React.SetStateAction<User | null>> }) {
  const router = useRouter()
  const { update } = useSession()
  const inputRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState(user.name ?? '')
  const [preview, setPreview] = useState(user.image ?? '')
  const [file, setFile] = useState<File>()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => () => {
    if (preview.startsWith('blob:')) URL.revokeObjectURL(preview)
  }, [preview])

  const handleImage = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0]
    if (!selected) return
    if (!selected.type.startsWith('image/') || selected.size > 5 * 1024 * 1024) {
      setError('Choose an image file smaller than 5 MB.')
      return
    }
    setError('')
    setFile(selected)
    setPreview(URL.createObjectURL(selected))
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setMessage('')
    if (!name.trim()) return setError('Your display name cannot be empty.')
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('name', name.trim())
      if (file) formData.append('file', file)
      const result = await axios.post('/api/edit', formData)
      setUser(result.data)
      // The database update has succeeded at this point. Refreshing the JWT is
      // useful for the next page load, but must not turn a successful save into
      // a client-side error if the auth endpoint is temporarily unavailable.
      try {
        await update({ name: result.data.name, image: result.data.image })
      } catch (sessionError) {
        console.warn('Profile saved, but the session refresh failed.', sessionError)
      }
      setFile(undefined)
      setMessage('Profile saved successfully.')
    } catch (err) {
      setError(axios.isAxiosError(err) ? err.response?.data?.message ?? 'Could not save your profile.' : 'Could not save your profile.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className='app-shell px-4 py-8 sm:py-12'>
      <section className='panel mx-auto w-full max-w-xl p-6 sm:p-9'>
        <button onClick={() => router.push('/')} className='icon-button mb-7' aria-label='Back to profile'><HiArrowLeft size={20} /></button>
        <p className='eyebrow'>Personal space</p>
        <h1 className='mt-2 text-3xl font-bold tracking-tight text-slate-950'>Edit your profile</h1>
        <p className='mt-2 text-sm leading-6 text-slate-500'>Keep your account details current so your workspace feels like yours.</p>

        <form className='mt-8 space-y-6' onSubmit={handleSubmit}>
          <div className='flex items-center gap-5'>
            <button type='button' onClick={() => inputRef.current?.click()} className='group relative h-24 w-24 shrink-0 overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-200' aria-label='Change profile photo'>
              {preview ? <Image src={preview} fill sizes='96px' className='object-cover' alt='Profile preview' unoptimized={preview.startsWith('blob:')} /> : <span className='grid h-full place-items-center text-3xl font-bold text-white'>{name.slice(0, 1).toUpperCase() || '?'}</span>}
              <span className='absolute inset-0 grid place-items-center bg-slate-950/45 text-white opacity-0 transition-opacity group-hover:opacity-100'><HiCamera size={24} /></span>
            </button>
            <div>
              <p className='font-semibold text-slate-800'>Profile photo</p>
              <p className='mt-1 text-sm text-slate-500'>JPG, PNG, WebP or GIF. Maximum 5 MB.</p>
              <button type='button' onClick={() => inputRef.current?.click()} className='mt-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700'>Upload a new photo</button>
            </div>
            <input ref={inputRef} onChange={handleImage} type='file' accept='image/*' className='hidden' />
          </div>

          <div>
            <label htmlFor='name' className='field-label'>Display name</label>
            <input id='name' maxLength={60} value={name} onChange={(e) => setName(e.target.value)} className='field-input' placeholder='How should we call you?' autoComplete='name' />
            <p className='mt-2 text-xs text-slate-400'>{name.length}/60 characters</p>
          </div>

          {error && <p role='alert' className='notice notice-error'>{error}</p>}
          {message && <p role='status' className='notice notice-success'><HiCheckCircle size={18} />{message}</p>}
          <div className='flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end'>
            <button type='button' onClick={() => router.push('/')} className='button-secondary'>Cancel</button>
            <button disabled={loading} className='button-primary'>{loading ? 'Saving changes…' : 'Save changes'}</button>
          </div>
        </form>
      </section>
    </main>
  )
}

export default Page
