'use client'

import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { FcGoogle } from 'react-icons/fc'
import { HiSparkles } from 'react-icons/hi2'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const callbackUrl = '/'

  const handleSignIn = async (event: React.FormEvent) => {
    event.preventDefault(); setError(''); setLoading(true)
    const result = await signIn('credentials', { email, password, redirect: false })
    setLoading(false)
    if (result?.error) return setError('Incorrect email or password. Please try again.')
    router.push(callbackUrl); router.refresh()
  }
  return <main className='app-shell grid place-items-center px-4 py-8'>
    <section className='panel w-full max-w-md p-7 sm:p-9'>
      <div className='mb-8 text-center'><span className='mx-auto grid h-11 w-11 place-items-center rounded-2xl bg-indigo-600 text-white'><HiSparkles size={22} /></span><p className='eyebrow mt-5'>Welcome back</p><h1 className='mt-2 text-3xl font-bold text-slate-950'>Sign in to Profilely</h1><p className='mt-2 text-sm text-slate-500'>Your personal profile space, in one place.</p></div>
      <form className='space-y-5' onSubmit={handleSignIn}>
        <div><label className='field-label' htmlFor='email'>Email address</label><input id='email' type='email' required autoComplete='email' className='field-input' placeholder='you@example.com' value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div><label className='field-label' htmlFor='password'>Password</label><input id='password' type='password' required autoComplete='current-password' className='field-input' placeholder='Enter your password' value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        {error && <p role='alert' className='notice notice-error'>{error}</p>}
        <button disabled={loading} className='button-primary w-full'>{loading ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <div className='my-6 flex items-center gap-3 text-xs font-medium text-slate-400'><span className='h-px flex-1 bg-slate-200' />OR<span className='h-px flex-1 bg-slate-200' /></div>
      <button onClick={() => signIn('google', { callbackUrl })} className='button-secondary w-full'><FcGoogle size={20} />Continue with Google</button>
      <p className='mt-7 text-center text-sm text-slate-500'>New here? <button onClick={() => router.push('/register')} className='font-bold text-indigo-600 hover:text-indigo-700'>Create an account</button></p>
    </section>
  </main>
}
