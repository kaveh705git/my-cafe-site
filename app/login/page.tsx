'use client'
import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function Login() {
  const [isLogin, setIsLogin] = useState(true)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  // فیلدهای فرم
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    if (isLogin) {
      // ورود
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        alert(error.message)
      } else {
        router.push('/')
        router.refresh()
      }
    } else {
      // ثبت‌نام و اعتبارسنجی
      if (password !== confirmPassword) {
        alert('رمز عبور و تکرار آن یکسان نیستند!')
        setLoading(false)
        return
      }
      if (password.length < 6) {
        alert('رمز عبور باید حداقل ۶ کاراکتر باشد.')
        setLoading(false)
        return
      }

      const { error } = await supabase.auth.signUp({ 
        email, 
        password,
        options: {
          data: {
            full_name: fullName,
            phone: phone
          }
        }
      })
      
      if (error) {
        alert(error.message)
      } else {
        alert('ثبت‌نام با موفقیت انجام شد! حالا می‌توانید وارد شوید.')
        setIsLogin(true) // تغییر به حالت ورود
        setPassword('')
        setConfirmPassword('')
      }
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4" dir="rtl">
      <div className="max-w-md w-full bg-slate-800 rounded-2xl shadow-2xl p-8 border border-slate-700">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-blue-400">
            {isLogin ? 'ورود به حساب' : 'ساخت حساب جدید'}
          </h2>
          <p className="text-slate-400 text-sm mt-2">
            {isLogin ? 'برای دسترسی به پنل، وارد شوید' : 'برای استفاده از خدمات، ثبت‌نام کنید'}
          </p>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          {!isLogin && (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">نام و نام خانوادگی</label>
                <input 
                  type="text" 
                  required
                  placeholder="مثلاً: کاوه محمدی" 
                  value={fullName} 
                  onChange={e => setFullName(e.target.value)} 
                  className="w-full px-4 py-3 rounded-lg bg-slate-900 border border-slate-600 text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" 
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">شماره موبایل</label>
                <input 
                  type="tel" 
                  required
                  placeholder="09123456789" 
                  value={phone} 
                  onChange={e => setPhone(e.target.value)} 
                  className="w-full px-4 py-3 rounded-lg bg-slate-900 border border-slate-600 text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" 
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">ایمیل</label>
            <input 
              type="email" 
              required
              placeholder="name@example.com" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              className="w-full px-4 py-3 rounded-lg bg-slate-900 border border-slate-600 text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" 
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">رمز عبور</label>
            <input 
              type="password" 
              required
              placeholder="••••••••" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              className="w-full px-4 py-3 rounded-lg bg-slate-900 border border-slate-600 text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" 
            />
          </div>

          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">تکرار رمز عبور</label>
              <input 
                type="password" 
                required
                placeholder="••••••••" 
                value={confirmPassword} 
                onChange={e => setConfirmPassword(e.target.value)} 
                className="w-full px-4 py-3 rounded-lg bg-slate-900 border border-slate-600 text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" 
              />
            </div>
          )}

          <div className="pt-4 space-y-3">
            <button 
              type="submit"
              disabled={loading} 
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-3 rounded-lg transition-colors disabled:opacity-50 shadow-lg shadow-blue-900/50"
            >
              {loading ? 'لطفا صبر کنید...' : (isLogin ? 'ورود' : 'ثبت‌نام')}
            </button>
          </div>
        </form>

        <div className="mt-6 text-center flex flex-col gap-2">
          <button 
            type="button"
            onClick={() => { setIsLogin(!isLogin); setPassword(''); setConfirmPassword(''); }} 
            className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
          >
            {isLogin ? 'حساب ندارید؟ ثبت‌نام کنید' : 'حساب دارید؟ وارد شوید'}
          </button>
          <Link href="/" className="text-sm text-slate-400 hover:text-white transition-colors">بازگشت به صفحه اصلی</Link>
        </div>
      </div>
    </div>
  )
}
