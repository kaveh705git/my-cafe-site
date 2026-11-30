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
  
  const [categories, setCategories] = useState<string[]>([])
  const [activeCategory, setActiveCategory] = useState<string>('همه')
  
  // استیت برای منوی موبایل
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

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
        const allowedCards = isSubscribed ? allCards : allCards.filter(c => c.required_tier === 'free')
        setCards(allowedCards)
        const uniqueCategories = Array.from(new Set(allowedCards.map(c => c.category || 'عمومی')))
        setCategories(uniqueCategories)
      }
      setLoading(false)
    }
    loadData()
  }, [])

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
      <header className="bg-slate-800 shadow-md sticky top-0 z-10 border-b border-slate-700 relative">
        <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
          
          {/* لوگو و نام سایت */}
          <div className="flex items-center gap-3">
            <Image src="/logo.png" alt="لوگو" width={40} height={40} className="rounded-lg object-cover" />
            <h1 className="text-2xl font-bold text-blue-400">کافی‌نت من</h1>
          </div>
          
          {user ? (
            <>
              {/* منوی دسکتاپ */}
              <div className="hidden md:flex items-center gap-3 bg-slate-900/40 px-4 py-2 rounded-xl border border-slate-700">
                
                {/* متن هوشمند راهنما (فقط اگر اشتراک ویژه نداشته باشد) */}
                {!hasSub && (
                  <span className="text-sm text-amber-400 font-medium ml-2 border-l border-slate-600 pl-3">
                    جهت بهره‌مندی از تمام امکانات اشتراک ویژه تهیه نمایید
                  </span>
                )}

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
                <span className="text-sm font-medium text-slate-200">{user.email}</span>
                <span className="text-xs text-slate-400 bg-slate-800 px-2 py-1 rounded border border-slate-600">{getPersianDate()}</span>
                <button onClick={() => supabase.auth.signOut().then(() => window.location.reload())} className="text-sm text-red-400 hover:text-white transition-colors bg-red-900/20 hover:bg-red-800/40 px-3 py-1.5 rounded-lg border border-red-900/50">خروج</button>
              </div>

              {/* دکمه منوی موبایل (همبرگری) */}
              <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden text-slate-300 hover:text-white focus:outline-none bg-slate-700/50 p-2 rounded-lg"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {isMobileMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path>
                  )}
                </svg>
              </button>
            </>
          ) : (
            <div className="flex items-center gap-4">
              {/* متن هوشمند راهنما (برای کاربران مهمان) */}
              <span className="hidden md:block text-sm text-amber-400 font-medium">
                جهت بهره‌مندی از تمام امکانات سایت ثبت‌نام کنید
              </span>
              <Link href="/login" className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors shadow-lg shadow-blue-900/50">ورود / ثبت‌نام</Link>
            </div>
          )}
        </div>

        {/* منوی کشویی موبایل */}
        {user && isMobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 w-full bg-slate-800 border-b border-slate-700 shadow-xl">
            <div className="flex flex-col gap-3 p-4">
              
              {/* متن هوشمند در موبایل */}
              {!hasSub && (
                <div className="bg-amber-900/30 text-amber-400 text-xs p-2 rounded-lg text-center border border-amber-800/50 mb-2">
                  جهت بهره‌مندی از تمام امکانات اشتراک ویژه تهیه نمایید
                </div>
              )}

              {/* وضعیت اشتراک */}
              <div className="flex justify-between items-center border-b border-slate-700 pb-2">
                <span className="text-sm text-slate-400">وضعیت اشتراک:</span>
                {hasSub ? (
                  <span className="text-xs bg-emerald-900 text-emerald-300 px-2 py-1 rounded-md font-bold border border-emerald-800">
                    ویژه فعال ({getRemainingDays(expiresAt)})
                  </span>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-xs bg-amber-900 text-amber-300 px-2 py-1 rounded-md font-bold border border-amber-800">عادی</span>
                    <Link href="/upgrade" onClick={() => setIsMobileMenuOpen(false)} className="text-xs bg-amber-500 hover:bg-amber-400 text-slate-900 px-2 py-1 rounded-md font-bold">ارتقا</Link>
                  </div>
                )}
              </div>
              
              {/* ایمیل */}
              <div className="flex justify-between items-center border-b border-slate-700 pb-2">
                <span className="text-sm text-slate-400">ایمیل:</span>
                <span className="text-sm text-slate-200">{user.email}</span>
              </div>

              {/* تاریخ */}
              <div className="flex justify-between items-center border-b border-slate-700 pb-2">
                <span className="text-sm text-slate-400">تاریخ:</span>
                <span className="text-sm text-slate-200">{getPersianDate()}</span>
              </div>

              {/* دکمه خروج */}
              <button 
                onClick={() => supabase.auth.signOut().then(() => window.location.reload())} 
                className="w-full mt-2 text-sm text-red-400 hover:text-white transition-colors bg-red-900/20 hover:bg-red-800/40 px-3 py-2 rounded-lg border border-red-900/50 text-center"
              >
                خروج از حساب
              </button>
            </div>
          </div>
        )}
      </header>

      {/* محتوای اصلی */}
      <main className="flex-grow max-w-7xl mx-auto px-4 py-10 w-full">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-100 mb-2">دسترسی سریع به سرویس‌ها</h2>
          <p className="text-slate-400 text-sm">لینک‌های مورد نیاز خود را انتخاب کنید.</p>
        </div>

        {/* دکمه‌های دسته‌بندی */}
        <div className="flex flex-wrap gap-2 mb-8">
          <button onClick={() => setActiveCategory('همه')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeCategory === 'همه' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>همه</button>
          {categories.map(cat => (
            <button key={cat} onClick={() => setActiveCategory(cat)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeCategory === cat ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>{cat}</button>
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
