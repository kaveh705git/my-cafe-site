'use client'
import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useRouter } from 'next/navigation'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleAuth = async (type: 'login' | 'signup') => {
    setLoading(true)
    let error;
    
    if (type === 'signup') {
      const res = await supabase.auth.signUp({ email, password })
      error = res.error
      if (!error) alert('ثبت‌نام انجام شد! حالا می‌توانید وارد شوید.')
    } else {
      const res = await supabase.auth.signInWithPassword({ email, password })
      error = res.error
      if (!error) {
        router.push('/') // هدایت به صفحه اصلی
        router.refresh()
      }
    }
    
    if (error) alert(error.message)
    setLoading(false)
  }

  return (
    <div style={{ maxWidth: '400px', margin: '100px auto', padding: '20px', fontFamily: 'sans-serif' }}>
      <h2>ورود / ثبت‌نام</h2>
      <input type="email" placeholder="ایمیل" value={email} onChange={e => setEmail(e.target.value)} style={{ display: 'block', width: '100%', padding: '10px', marginBottom: '10px', border: '1px solid #ccc', borderRadius: '5px' }} />
      <input type="password" placeholder="رمز عبور" value={password} onChange={e => setPassword(e.target.value)} style={{ display: 'block', width: '100%', padding: '10px', marginBottom: '20px', border: '1px solid #ccc', borderRadius: '5px' }} />
      
      <button onClick={() => handleAuth('login')} disabled={loading} style={{ width: '100%', padding: '10px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '5px', marginBottom: '10px', cursor: 'pointer' }}>ورود</button>
      <button onClick={() => handleAuth('signup')} disabled={loading} style={{ width: '100%', padding: '10px', background: '#10b981', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>ثبت‌نام</button>
    </div>
  )
}
