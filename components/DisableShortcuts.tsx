'use client'
import { useEffect } from 'react'

export default function DisableShortcuts() {
  useEffect(() => {
    // ۱. غیرفعال کردن کلیک راست
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault()
    }

    // ۲. غیرفعال کردن کلیدهای میانبر (F12, Ctrl+Shift+I, Ctrl+U, Ctrl+P و...)
    const handleKeyDown = (e: KeyboardEvent) => {
      // F12
      if (e.key === 'F12') {
        e.preventDefault()
      }
      
      // Ctrl+Shift+I (ابزار توسعه‌دهنده)
      if (e.ctrlKey && e.shiftKey && e.key === 'I') {
        e.preventDefault()
      }

      // Ctrl+Shift+J (کنسول)
      if (e.ctrlKey && e.shiftKey && e.key === 'J') {
        e.preventDefault()
      }

      // Ctrl+U (نمایش سورس کد)
      if (e.ctrlKey && e.key === 'u') {
        e.preventDefault()
      }

      // Ctrl+P (پرینت)
      if (e.ctrlKey && e.key === 'p') {
        e.preventDefault()
      }
    }

    // اضافه کردن شنونده‌های رویداد
    document.addEventListener('contextmenu', handleContextMenu)
    document.addEventListener('keydown', handleKeyDown)

    // پاکسازی هنگام از بین رفتن کامپوننت
    return () => {
      document.removeEventListener('contextmenu', handleContextMenu)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  return null // این کامپوننت هیچ ظاهری ندارد
}
