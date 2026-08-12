'use client'

import Image from 'next/image'
import { signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useContext, useState } from 'react'
import { HiArrowRightOnRectangle, HiCalendarDays, HiPencilSquare, HiSparkles } from 'react-icons/hi2'
import { userDataContext } from '@/context/UserContext'

function Page() {
  const data = useContext(userDataContext)
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const user = data?.user
  const initial = user?.name?.slice(0, 1).toUpperCase() || user?.email?.slice(0, 1).toUpperCase() || '?'

  const handleSignOut = async () => {
    setLoading(true)
    await signOut({ callbackUrl: '/login' })
  }

  if (!user) return <main className='app-shell grid min-h-screen place-items-center px-4'><div className='panel flex items-center gap-3 px-6 py-5 text-slate-600'><span className='loading-dot' />Loading your workspace…</div></main>

  return (
    <main className='app-shell px-4 py-8 sm:py-12'>
      <section className='mx-auto w-full max-w-5xl'>
        <nav className='mb-10 flex items-center justify-between'>
          <div className='flex items-center gap-2 font-bold text-slate-900'><span className='grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-white'><HiSparkles size={19} /></span>Profilely</div>
          <button onClick={handleSignOut} disabled={loading} className='button-secondary !px-3 !py-2 text-sm'><HiArrowRightOnRectangle size={18} />{loading ? 'Signing out…' : 'Sign out'}</button>
        </nav>
        <div className='grid gap-6 lg:grid-cols-[1.35fr_0.65fr]'>
          <section className='panel overflow-hidden'>
            <div className='h-32 bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-500' />
            <div className='px-6 pb-7 sm:px-9'>
              <div className='-mt-14 flex flex-wrap items-end justify-between gap-4'>
                <div className='relative grid h-28 w-28 place-items-center overflow-hidden rounded-3xl border-4 border-white bg-slate-900 text-4xl font-bold text-white shadow-xl'>
                  {user.image ? <Image src={user.image} fill sizes='112px' className='object-cover' alt={`${user.name ?? 'User'} profile photo`} /> : initial}
                </div>
                <button onClick={() => router.push('/edit')} className='button-primary'><HiPencilSquare size={18} />Edit profile</button>
              </div>
              <p className='eyebrow mt-7'>Your account</p>
              <h1 className='mt-2 text-3xl font-bold tracking-tight text-slate-950'>Hello, {user.name || 'there'}.</h1>
              <p className='mt-2 text-slate-500'>{user.email}</p>
              <div className='mt-7 grid gap-3 border-t border-slate-100 pt-6 sm:grid-cols-2'>
                <div className='rounded-2xl bg-slate-50 p-4'><p className='text-sm font-medium text-slate-500'>Profile status</p><p className='mt-1 font-semibold text-emerald-600'>● Active</p></div>
                <div className='rounded-2xl bg-slate-50 p-4'><p className='text-sm font-medium text-slate-500'>Account email</p><p className='mt-1 truncate font-semibold text-slate-800'>{user.email}</p></div>
              </div>
            </div>
          </section>
          <aside className='panel p-6 sm:p-7'>
            <p className='eyebrow'>Quick overview</p>
            <h2 className='mt-2 text-xl font-bold text-slate-900'>Everything looks good</h2>
            <p className='mt-3 text-sm leading-6 text-slate-500'>Your profile is ready. Add a photo and a display name to make it more recognizable.</p>
            <div className='mt-7 flex items-center gap-3 rounded-2xl border border-indigo-100 bg-indigo-50 p-4 text-sm text-indigo-900'><HiCalendarDays size={22} className='shrink-0' /><span>Your account session stays active for 30 days.</span></div>
          </aside>
        </div>
      </section>
    </main>
  )
}

export default Page
