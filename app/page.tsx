'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Home() {
  const [cards, setCards] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [hasSub, setHasSub] = useState(false)

  useEffect(() => {
    async function getData() {
      // ۱. گرفتن اطلاعات کاربر
      const { data: { session } } = await supabase.auth.getSession()
      const currentUser = session?.user || null
      setUser(currentUser)

      let isSubscribed = false

      // ۲. اگر کاربر لاگین کرده، بررسی اشتراک
      if (currentUser) {
        const { data: subData } = await supabase
          .from('memberships')
          .select('*')
          .eq('user_id', currentUser.id)
          const { data: subData } = await supabase.from('memberships').select('*').eq('user_id', currentUser.id).maybeSingle()
        
        if (subData) {
          // بررسی اینکه اشتراک منقضی نشده باشد
          if (!subData.expires_at || new Date(subData.expires_at) > new Date()) {
            isSubscribed = true
          }
        }
      }
      setHasSub(isSubscribed)

      // ۳. خواندن کارت‌ها (RLS خودش فیلتر می‌کند، اما ما هم در کد محدودیت می‌گذاریم)
      const { data: cardsData } = await supabase.from('cards').select('*')
      if (cardsData) {
        if (isSubscribed) {
          setCards(cardsData) // کاربر اشتراکی: همه کارت‌ها
        } else {
          setCards(cardsData.filter((c: any) => c.required_tier === 'free')) // کاربر عادی: فقط رایگان‌ها
        }
      }
      setLoading(false)
    }
    getData()
  }, [])

  if (loading) return <div style={{ padding: '50px', textAlign: 'center' }}>در حال بارگذاری...</div>

  return (
    <main style={{ padding: '50px', maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '30px', fontWeight: 'bold', marginBottom: '20px' }}>سایت کافی‌نت من</h1>
      
      {user ? (
        <div style={{ marginBottom: '20px', padding: '10px', backgroundColor: hasSub ? '#dcfce7' : '#fef3c7', borderRadius: '5px' }}>
          شما وارد شده‌اید: <strong>{user.email}</strong>
          {hasSub ? ' (اشتراک ویژه فعال است)' : ' (اشتراک عادی)'}
          <button 
            onClick={() => { supabase.auth.signOut(); window.location.reload(); }} 
            style={{ marginLeft: '20px', color: 'red', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
          >
            خروج
          </button>
        </div>
      ) : (
        <div style={{ marginBottom: '20px' }}>
          <a href="/login" style={{ color: 'blue' }}>ورود / ثبت‌نام</a> (برای دیدن کارت‌های ویژه وارد شوید)
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
        {cards.map((card) => (
          <div key={card.id} style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '10px', backgroundColor: '#fff' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold' }}>{card.title}</h2>
            <p style={{ color: '#666', margin: '10px 0' }}>{card.description || 'بدون توضیح'}</p>
            <p style={{ fontSize: '14px', color: card.required_tier === 'free' ? 'green' : 'red', marginBottom: '15px' }}>
              نوع: {card.required_tier === 'free' ? 'رایگان' : 'ویژه (اشتراکی)'}
            </p>
            <a href={card.url} target="_blank" rel="noopener noreferrer" style={{ display: 'block', textAlign: 'center', backgroundColor: '#2563eb', color: 'white', padding: '10px', borderRadius: '5px', textDecoration: 'none' }}>
              ورود به سایت
            </a>
          </div>
        ))}
      </div>
    </main>
  )
}
