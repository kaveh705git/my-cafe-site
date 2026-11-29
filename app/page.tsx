'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Home() {
  const [cards, setCards] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    async function getData() {
      // ۱. بررسی اینکه آیا کاربر لاگین کرده است یا خیر
      const { data: { session } } = await supabase.auth.getSession()
      setUser(session?.user || null)

      // ۲. خواندن کارت‌ها (دیتابیس خودش بر اساس RLS فیلتر می‌کند)
      console.log('USER ID:', session?.user?.id)
const { data: checkSub } = await supabase.from('memberships').select('*')
console.log('SUBSCRIPTION DATA:', checkSub)
      const { data, error } = await supabase.from('cards').select('*')
      if (data) setCards(data)
      
      setLoading(false)
    }
    getData()
  }, [])

  if (loading) return <div style={{ padding: '50px', textAlign: 'center' }}>در حال بارگذاری...</div>

  return (
    <main style={{ padding: '50px', maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '30px', fontWeight: 'bold', marginBottom: '20px' }}>سایت کافی‌نت من</h1>
      
      {/* نمایش وضعیت کاربر */}
      {user ? (
        <div style={{ marginBottom: '20px', padding: '10px', backgroundColor: '#e0f2fe', borderRadius: '5px' }}>
          شما وارد شده‌اید: <strong>{user.email}</strong>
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
      {cards.length === 0 && <p style={{ textAlign: 'center', marginTop: '20px' }}>هیچ کارتی در دیتابیس پیدا نشد.</p>}
    </main>
  )
}
