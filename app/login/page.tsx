'use client'
import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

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
        router.push('/')
        router.refresh()
      }
    }
    
    if (error) alert(error.message)
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4" dir="rtl">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-800">خوش آمدید</h2>
          <p className="text-gray-500 text-sm mt-2">برای دسترسی به پنل، وارد شوید</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ایمیل</label>
            <input 
              type="email" 
              placeholder="name@example.com" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" 
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">رمز عبور</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" 
            />
          </div>

          <div className="pt-2 space-y-3">
            <button 
              onClick={() => handleAuth('login')} 
              disabled={loading} 
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg transition-colors disabled:opacity-50"
            >
              {loading ? 'لطفا صبر کنید...' : 'ورود'}
            </button>
            
            <button 
              onClick={() => handleAuth('signup')} 
              disabled={loading} 
              className="w-full bg-white border-2 border-gray-200 hover:border-gray-300 text-gray-700 font-medium py-3 rounded-lg transition-colors disabled:opacity-50"
            >
              ساخت حساب جدید
            </button>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link href="/" className="text-sm text-blue-600 hover:underline">بازگشت به صفحه اصلی</Link>
        </div>
      </div>
    </div>
  )
}
