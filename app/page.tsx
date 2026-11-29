'use client'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import Link from 'next/link'

export default function Home() {
  const [cards, setCards] = useState<any[]>([])
  const [user, setUser] = useState<any>(null)
  const [hasSub, setHasSub] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      const { data: { session } } = await supabase.auth.getSession()
      const currentUser = session?.user || null
      setUser(currentUser)

      let isSubscribed = false
      if (currentUser) {
        const { data: sub } = await supabase
          .from('memberships')
          .select('*')
          .eq('user_id', currentUser.id)
          .maybeSingle()
        
        if (sub && (!sub.expires_at || new Date(sub.expires_at) > new Date())) {
          isSubscribed = true
        }
      }
      setHasSub(isSubscribed)

      const { data: allCards } = await supabase.from('cards').select('*').order('id')
      if (allCards) {
        setCards(isSubscribed ? allCards : allCards.filter(c => c.required_tier === 'free'))
      }
      setLoading(false)
    }
    loadData()
  }, [])

  if (loading) return (
    <div className="flex justify-center items-center h-screen bg-gray-50">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800" dir="rtl">
      {/* هدر سایت */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-600 flex items-center gap-2">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
            کافی‌نت من
          </h1>
          
          {user ? (
            <div className="flex items-center gap-4">
              <div className="flex flex-col items-end">
                <span className="text-sm font-medium">{user.email}</span>
                {hasSub ? (
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-bold">اشتراک ویژه</span>
                ) : (
                  <span className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full font-bold">اشتراک عادی</span>
                )}
              </div>
              <button 
                onClick={() => supabase.auth.signOut().then(() => window.location.reload())} 
                className="text-sm text-red-500 hover:text-red-700 transition-colors"
              >
                خروج
              </button>
            </div>
          ) : (
            <Link href="/login" className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors shadow-md">
              ورود / ثبت‌نام
            </Link>
          )}
        </div>
      </header>

      {/* محتوای اصلی */}
      <main className="max-w-6xl mx-auto px-4 py-10">
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-2">دسترسی سریع به سرویس‌ها</h2>
          <p className="text-gray-500 text-sm">لینک‌های مورد نیاز خود را انتخاب کنید.</p>
        </div>

        {/* گرید کارت‌ها */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {cards.map(card => (
            <div key={card.id} className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-shadow duration-300 border border-gray-100 flex flex-col overflow-hidden">
              <div className="p-5 flex-1">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-bold text-lg text-gray-800">{card.title}</h3>
                  {card.required_tier === 'free' ? (
                    <span className="bg-green-50 text-green-600 text-xs px-2 py-1 rounded-md font-medium">رایگان</span>
                  ) : (
                    <span className="bg-purple-50 text-purple-600 text-xs px-2 py-1 rounded-md font-medium flex items-center gap-1">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd"></path></svg>
                      ویژه
                    </span>
                  )}
                </div>
              </div>
              <div className="p-4 bg-gray-50 border-t border-gray-100">
                <a 
                  href={card.url} 
                  target="_blank" 
                  rel="noreferrer" 
                  className="flex items-center justify-center gap-2 w-full bg-white border border-gray-200 hover:border-blue-600 hover:text-blue-600 text-gray-700 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  <span>ورود به سایت</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
                </a>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
