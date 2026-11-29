'use client'
import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function Upgrade() {
  const [loading, setLoading] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [hasRequested, setHasRequested] = useState(false)
  const router = useRouter()

  useEffect(() => {
    async function checkUser() {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        router.push('/login') // اگر کاربر لاگین نبود، به صفحه ورود برود
        return
      }
      setUser(session.user)

      // چک کردن اینکه آیا قبلا درخواست داده یا نه
      const { data } = await supabase.from('requests').select('*').eq('user_id', session.user.id).eq('status', 'pending').maybeSingle()
      if (data) setHasRequested(true)
    }
    checkUser()
  }, [router])

  const handleRequest = async () => {
    setLoading(true)
    const { error } = await supabase.from('requests').insert({
      user_id: user.id,
      user_email: user.email
    })

    if (error) {
      alert('خطا در ثبت درخواست: ' + error.message)
    } else {
      setHasRequested(true)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center p-4" dir="rtl">
      <div className="max-w-lg w-full bg-slate-800 rounded-2xl shadow-2xl border border-slate-700 p-8 text-center">
        <h1 className="text-2xl font-bold text-amber-400 mb-4">تهیه اشتراک ویژه</h1>
        <p className="text-slate-300 mb-8 leading-relaxed">
          با تهیه اشتراک ویژه، به تمام کارت‌های پرو (قفل شده) دسترسی پیدا می‌کنید. 
          برای فعال‌سازی، دکمه زیر را بزنید تا درخواست شما برای مدیر سایت ارسال شود.
        </p>

        {hasRequested ? (
          <div className="bg-emerald-900/50 border border-emerald-500 text-emerald-300 p-4 rounded-xl">
            درخواست شما با موفقیت ثبت شد. پس از تایید مدیر، اشتراک شما فعال می‌شود.
          </div>
        ) : (
          <button 
            onClick={handleRequest} 
            disabled={loading}
            className="w-full bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold py-3 rounded-xl transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50"
          >
            {loading ? 'در حال ثبت...' : 'ثبت درخواست اشتراک ویژه'}
          </button>
        )}

        <div className="mt-8">
          <Link href="/" className="text-sm text-slate-400 hover:text-white transition-colors">بازگشت به صفحه اصلی</Link>
        </div>
      </div>
    </div>
  )
}
