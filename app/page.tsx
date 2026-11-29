import { supabase } from '../lib/supabase'

export default async function Home() {
  const { data: cards, error } = await supabase.from('cards').select('*')

  if (error) {
    return <div className="p-10 text-red-500">خطا در اتصال به دیتابیس: {error.message}</div>
  }

  return (
    <main className="p-10 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">سایت کافی‌نت من</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {cards?.map((card) => (
          <div key={card.id} className="border p-4 rounded-lg shadow">
            <h2 className="text-xl font-bold">{card.title}</h2>
            <p className="text-gray-600">{card.description}</p>
            <p className="text-sm text-blue-500 mt-2">نوع دسترسی: {card.required_tier}</p>
            <a href={card.url} target="_blank" rel="noopener noreferrer" className="block mt-3 text-white bg-blue-600 text-center py-2 rounded">
              ورود به سایت
            </a>
          </div>
        ))}
      </div>
    </main>
  )
}
