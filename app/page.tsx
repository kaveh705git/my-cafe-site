'use client'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Home() {
  const [cards, setCards] = useState<any[]>([])
  const [user, setUser] = useState<any>(null)
  const [hasSub, setHasSub] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      // ۱. گرفتن کاربر
      const { data: { session } } = await supabase.auth.getSession()
      const currentUser = session?.user || null
      setUser(currentUser)

      let isSubscribed = false
      
      // ۲. اگر کاربر لاگین بود، اشتراکش را چک کن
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

      // ۳. کارت‌ها را بگیر و فیلتر کن
      const { data: allCards } = await supabase.from('cards').select('*').order('id')
      if (allCards) {
        setCards(isSubscribed ? allCards : allCards.filter(c => c.required_tier === 'free'))
      }
      setLoading(false)
    }
    loadData()
  }, [])

  if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>در حال بارگذاری...</div>

  return (
    <main style={{ padding: '40px', maxWidth: '800px', margin: '0 auto', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1>کافی‌نت من</h1>
        {user ? (
          <div>
            <span>{user.email}</span>
            {hasSub ? <span style={{ color: 'green', marginRight: '10px' }}>(ویژه)</span> : <span style={{ color: 'orange', marginRight: '10px' }}>(عادی)</span>}
            <button onClick={() => supabase.auth.signOut().then(() => window.location.reload())} style={{ color: 'red', background: 'none', border: 'none', cursor: 'pointer' }}>خروج</button>
          </div>
        ) : (
          <a href="/login" style={{ color: 'blue' }}>ورود / ثبت‌نام</a>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
        {cards.map(card => (
          <div key={card.id} style={{ border: '1px solid #ddd', padding: '20px', borderRadius: '8px' }}>
            <h3>{card.title}</h3>
            <p style={{ color: card.required_tier === 'free' ? 'green' : 'red' }}>
              {card.required_tier === 'free' ? 'رایگان' : 'ویژه (اشتراکی)'}
            </p>
            <a href={card.url} target="_blank" rel="noreferrer" style={{ display: 'block', textAlign: 'center', background: '#2563eb', color: 'white', padding: '10px', textDecoration: 'none', borderRadius: '5px', marginTop: '10px' }}>ورود به سایت</a>
          </div>
        ))}
      </div>
    </main>
  )
}
