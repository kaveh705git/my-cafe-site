import { Vazirmatn } from 'next/font/google'
import './globals.css'
import DisableShortcuts from '../components/DisableShortcuts'

const vazirmatn = Vazirmatn({ 
  subsets: ['arabic'],
  variable: '--font-vazirmatn',
})

export const metadata = {
  title: 'سایت کافی نت من',
  description: 'دسترسی سریع به سرویس‌ها',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fa" dir="rtl">
      <body className={`${vazirmatn.variable} font-sans antialiased`}>
        <DisableShortcuts />
        {children}
      </body>
    </html>
  )
}
