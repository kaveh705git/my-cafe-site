'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Home() {
  const [cards, setCards] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    async function fetchCards() {
      const { data, error } = await supabase.from('cards').select('*')
      
      if (error) {
        setErrorMsg('خطا در اتصال به دیتابیس: ' + error.message)
      } else if (data) {
        setCards(data)
      }
      setLoading(false)
    }

    fetchCards()
  }, [])

  if (loading) {
    return <div style={{ padding: '50px', textAlign: 'center' }}>در حال بارگذاری کارت‌ها...</div>
  }

  if (errorMsg) {
    return <div style={{ padding: '50px', textAlign: 'center', color: 'red' }}>{errorMsg}</div>
  }

  return (
    <main style={{ padding: '50px', maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '30px', fontWeight: 'bold', marginBottom: '20px' }}>سایت کافی‌نت من</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
        {cards.map((card) => (
          <div key={card.id} style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '10px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold' }}>{card.title}</h2>
            <p style={{ color: '#666', margin: '10px 0' }}>{card.description}</p>
            <p style={{ fontSize: '14px', color: 'blue', marginBottom: '15px' }}>
              نوع دسترسی: {card.required_tier === 'free' ? 'رایگان' : 'ویژه (اشتراکی)'}
            </p>
            <a 
              href={card.url} 
              target="_blank" 
              rel="noopener noreferrer" 
              style={{ display: 'block', textAlign: 'center', backgroundColor: '#2563eb', color: 'white', padding: '10px', borderRadius: '5px', textDecoration: 'none' }}
            >
              ورود به سایت
            </a>
          </div>
        ))}
      </div>
      {cards.length === 0 && <p style={{ textAlign: 'center', marginTop: '20px' }}>هیچ کارتی در دیتابیس پیدا نشد.</p>}
    </main>
  )
}
