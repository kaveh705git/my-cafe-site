'use client'

import { useState } from 'react'
import { supabase } from '../../lib/supabase'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [isLogin, setIsLogin] = useState(true) // true برای ورود، false برای ثبت‌نام

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage('در حال پردازش...')

    if (isLogin) {
      // ورود
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setMessage('خطا در ورود: ' + error.message)
      else setMessage('ورود موفقیت‌آمیز بود!')
    } else {
      // ثبت‌نام
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) setMessage('خطا در ثبت‌نام: ' + error.message)
      else setMessage('ثبت‌نام موفق! لطفاً ایمیل خود را چک کنید.')
    }
  }

  return (
    <div style={{ padding: '50px', maxWidth: '400px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px' }}>
        {isLogin ? 'ورود به سایت' : 'ثبت‌نام در سایت'}
      </h1>
      
      <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <input 
          type="email" 
          placeholder="ایمیل" 
          value={email} 
          onChange={(e) => setEmail(e.target.value)} 
          required
          style={{ padding: '10px', border: '1px solid #ccc', borderRadius: '5px' }}
        />
        <input 
          type="password" 
          placeholder="رمز عبور" 
          value={password} 
          onChange={(e) => setPassword(e.target.value)} 
          required
          style={{ padding: '10px', border: '1px solid #ccc', borderRadius: '5px' }}
        />
        <button type="submit" style={{ padding: '10px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
          {isLogin ? 'ورود' : 'ثبت‌نام'}
        </button>
      </form>

      {message && <p style={{ marginTop: '20px', color: 'red' }}>{message}</p>}

      <p style={{ marginTop: '20px', textAlign: 'center' }}>
        {isLogin ? 'حساب ندارید؟ ' : 'قبلاً ثبت‌نام کرده‌اید؟ '}
        <button onClick={() => setIsLogin(!isLogin)} style={{ color: 'blue', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>
          {isLogin ? 'ثبت‌نام کنید' : 'وارد شوید'}
        </button>
      </p>
    </div>
  )
}
