'use client'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import Link from 'next/link'
import Image from 'next/image'

export default function Home() {
  const [cards, setCards] = useState<any[]>([])
  const [user, setUser] = useState<any>(null)
  const [hasSub, setHasSub] = useState(false)
  const [expiresAt, setExpiresAt] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  
  // استیت برای دسته‌بندی
  const [categories, setCategories] = useState<string[]>([])
  const [activeCategory, setActiveCategory] = useState<string>('همه')

  const getPersianDate = () => {
    const date = new Date();
    return new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
  };

  const getRemainingDays = (expiryDate: string | null) => {
    if (!expiryDate) return 'نامحدود'
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return 'منقضی شده';
    if (diffDays === 0) return 'امروز آخرین روز';
    return `${diffDays} روز مانده`;
  };

  useEffect(() => {
    async function loadData() {
      const { data: { session } } = await supabase.auth.getSession()
      const currentUser = session?.user || null
      setUser(currentUser)

      let isSubscribed = false
      if (currentUser) {
        const { data: sub } = await supabase.from('memberships').select('*').eq('user_id', currentUser.id).maybeSingle()
        if (sub && (!sub.expires_at || new Date(sub.expires_at) > new Date())) isSubscribed = true
        if (sub) setExpiresAt(sub.expires_at)
      }
      setHasSub(isSubscribed)

      const { data: allCards } = await supabase.from('cards').select('*').order('id')
      if (allCards) {
        // فقط کارت‌هایی که کاربر اجازه دیدنشون رو داره
        const allowedCards = isSubscribed ? allCards : allCards.filter(c => c.required_tier === 'free')
        setCards(allowedCards)
        
        // استخراج دسته‌بندی‌های یکتا برای دکمه‌ها
        const uniqueCategories = Array.from(new Set(allowedCards.map(c => c.category || 'عمومی')))
        setCategories(uniqueCategories)
      }
      setLoading(false)
    }
    loadData()
  }, [])

  // فیلتر کردن کارت‌ها بر اساس دسته انتخاب شده
  const filteredCards = activeCategory === 'همه' 
    ? cards 
    : cards.filter(c => (c.category || 'عمومی') === activeCategory)

  if (loading) return (
    <div className="flex justify-center items-center h-screen bg-slate-900">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-400"></div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col" dir="rtl">

      {/* هدر سایت */}
      <header className="bg-slate-800 shadow-md sticky top-0 z-10 border-b border-slate-700">
        {/* استفاده از flex-col برای موبایل و flex-row برای دسکتاپ */}
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col md:flex-row justify-between items-center gap-4">
          
          {/* لوگو و نام سایت */}
          <div className="flex items-center gap-3 w-full md:w-auto justify-center md:justify-start">
            <Image 
              src="/logo.png" 
              alt="لوگو" 
              width={40} 
              height={40} 
              className="rounded-lg object-cover"
            />
            <h1 className="text-2xl font-bold text-blue-400">کافی‌نت من</h1>
          </div>
          
          {user ? (
            <div className="flex flex-wrap items-center justify-center md:justify-end gap-2 md:gap-3 bg-slate-900/40 px-4 py-2 rounded-xl border border-slate-700 w-full md:w-auto">
              
              {/* ۱. نوع اشتراک (راست‌ترین المان در صفحه RTL) */}
              {hasSub ? (
                <span className="text-xs bg-emerald-900 text-emerald-300 px-3 py-1.5 rounded-md font-bold border border-emerald-800 flex items-center gap-2">
                  <span>اشتراک ویژه فعال</span>
                  <span className="bg-emerald-950 text-emerald-400 px-1.5 py-0.5 rounded text-[10px]">{getRemainingDays(expiresAt)}</span>
                </span>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-amber-900 text-amber-300 px-2 py-1 rounded-md font-bold border border-amber-800">اشتراک عادی</span>
                  <Link href="/upgrade" className="text-xs bg-amber-500 hover:bg-amber-400 text-slate-900 px-2 py-1 rounded-md font-bold transition-colors">ارتقا</Link>
                </div>
              )}

              {/* ۲. ایمیل */}
              <span className="text-sm font-medium text-slate-200">{user.email}</span>

              {/* ۳. تاریخ */}
              <span className="text-xs text-slate-400 bg-slate-800 px-2 py-1 rounded border border-slate-600">
                {getPersianDate()}
              </span>

              {/* ۴. دکمه خروج (چپ‌ترین المان در صفحه RTL) */}
              <button 
                onClick={() => supabase.auth.signOut().then(() => window.location.reload())} 
                className="text-sm text-red-400 hover:text-white transition-colors bg-red-900/20 hover:bg-red-800/40 px-3 py-1.5 rounded-lg border border-red-900/50"
              >
                خروج
              </button>

            </div>
          ) : (
            <Link href="/login" className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors shadow-lg shadow-blue-900/50 w-full md:w-auto text-center">
              ورود / ثبت‌نام
            </Link>
          )}
        </div>
      </header>

      {/* محتوای اصلی */}
      <main className="flex-grow max-w-7xl mx-auto px-4 py-10 w-full">
        
        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-100 mb-2">دسترسی سریع به سرویس‌ها</h2>
          <p className="text-slate-400 text-sm">لینک‌های مورد نیاز خود را انتخاب کنید.</p>
        </div>

        {/* دکمه‌های دسته‌بندی */}
        <div className="flex flex-wrap gap-2 mb-8">
          <button 
            onClick={() => setActiveCategory('همه')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeCategory === 'همه' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
          >
            همه
          </button>
          {categories.map(cat => (
            <button 
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeCategory === cat ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* گرید کارت‌ها */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {filteredCards.map(card => (
            <div key={card.id} className="bg-slate-800 rounded-2xl shadow-lg hover:shadow-blue-900/30 transition-all duration-300 border border-slate-700 flex flex-col overflow-hidden">
              <div className="p-5 flex-1">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-bold text-lg text-slate-100">{card.title}</h3>
                  {card.required_tier === 'free' ? (
                    <span className="bg-emerald-900 text-emerald-300 text-xs px-2 py-1 rounded-md font-medium">رایگان</span>
                  ) : (
                    <span className="bg-purple-900 text-purple-300 text-xs px-2 py-1 rounded-md font-medium flex items-center gap-1">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd"></path></svg>
                      ویژه
                    </span>
                  )}
                </div>
              </div>
              <div className="p-4 bg-slate-900/50 border-t border-slate-700">
                <a href={card.url} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 w-full bg-slate-800 border border-slate-600 hover:border-blue-400 hover:text-blue-400 text-slate-300 py-2 rounded-lg text-sm font-medium transition-colors">
                  <span>ورود به سایت</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
                </a>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* فوتر سایت */}
      <footer className="bg-slate-800 border-t border-slate-700 py-3 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-400 text-base">
          <p>حقوق وبسایت برای کاوه IT محفوظ است - سال 1405 - پشتیبانی ( 09182716632 )</p>
        </div>
      </footer>
    </div>
  )
}
