'use client'

import axios from 'axios'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { FcGoogle } from 'react-icons/fc'
import { HiSparkles } from 'react-icons/hi2'

export default function Register() {
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState('')
  const [error, setError] = useState(''); const [loading, setLoading] = useState(false); const router = useRouter()
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setError(''); setLoading(true)
    try { await axios.post('/api/auth/register', { name, email, password }); const result = await signIn('credentials', { email, password, redirect: false }); if (result?.error) router.push('/login'); else { router.push('/'); router.refresh() } }
    catch (err) { setError(axios.isAxiosError(err) ? err.response?.data?.message ?? 'Unable to create your account.' : 'Unable to create your account.') }
    finally { setLoading(false) }
  }
  return <main className='app-shell grid place-items-center px-4 py-8'>
    <section className='panel w-full max-w-md p-7 sm:p-9'>
      <div className='mb-8 text-center'><span className='mx-auto grid h-11 w-11 place-items-center rounded-2xl bg-indigo-600 text-white'><HiSparkles size={22} /></span><p className='eyebrow mt-5'>Get started</p><h1 className='mt-2 text-3xl font-bold text-slate-950'>Create your account</h1><p className='mt-2 text-sm text-slate-500'>Set up your profile in less than a minute.</p></div>
      <form className='space-y-5' onSubmit={submit}>
        <div><label htmlFor='name' className='field-label'>Display name</label><input id='name' required maxLength={60} autoComplete='name' className='field-input' placeholder='Your name' value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div><label htmlFor='email' className='field-label'>Email address</label><input id='email' required type='email' autoComplete='email' className='field-input' placeholder='you@example.com' value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div><label htmlFor='password' className='field-label'>Password</label><input id='password' required minLength={6} type='password' autoComplete='new-password' className='field-input' placeholder='At least 6 characters' value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        {error && <p role='alert' className='notice notice-error'>{error}</p>}
        <button disabled={loading} className='button-primary w-full'>{loading ? 'Creating account…' : 'Create account'}</button>
      </form>
      <div className='my-6 flex items-center gap-3 text-xs font-medium text-slate-400'><span className='h-px flex-1 bg-slate-200' />OR<span className='h-px flex-1 bg-slate-200' /></div>
      <button onClick={() => signIn('google', { callbackUrl: '/' })} className='button-secondary w-full'><FcGoogle size={20} />Continue with Google</button>
      <p className='mt-7 text-center text-sm text-slate-500'>Already registered? <button onClick={() => router.push('/login')} className='font-bold text-indigo-600 hover:text-indigo-700'>Sign in</button></p>
    </section>
  </main>
}
