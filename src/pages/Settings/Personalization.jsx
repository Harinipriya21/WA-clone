import { useEffect, useState } from 'react'

const themes = [
  { key: 'system', label: 'System default' },
  { key: 'light', label: 'Light' },
  { key: 'dark', label: 'Dark' },
]

const wallpapers = [
  '#0b141a', '#111b21', '#202c33', '#2a3942', '#0ea5e9', '#6b7280',
  '#1f2937', '#334155', '#065f46', '#991b1b', '#7c3aed', '#15803d'
]

export default function Personalization() {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'system')
  const [wall, setWall] = useState(localStorage.getItem('chat_wall') || '')

  useEffect(() => {
    localStorage.setItem('theme', theme)
    const el = document.documentElement
    if (theme === 'dark') el.classList.add('dark')
    else if (theme === 'light') el.classList.remove('dark')
    else {
      const isDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      el.classList.toggle('dark', isDark)
    }
  }, [theme])

  useEffect(() => {
    localStorage.setItem('chat_wall', wall)
    // The chat window reads this from localStorage to set background
    document.dispatchEvent(new CustomEvent('wa:wallpaper:changed', { detail: { wall } }))
  }, [wall])

  return (
    <div className="max-w-2xl">
      <h2 className="text-xl font-semibold mb-4">Personalization</h2>

      <div className="mb-6">
        <div className="text-sm text-gray-500 mb-2">Theme</div>
        <select value={theme} onChange={(e)=>setTheme(e.target.value)} className="rounded-md bg-gray-100 dark:bg-[#202c33] px-3 py-2">
          {themes.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
        </select>
      </div>

      <div className="mb-6">
        <div className="text-sm text-gray-500 mb-2">Chat wallpaper</div>
        <div className="grid grid-cols-6 gap-3">
          {wallpapers.map((c) => (
            <button key={c} onClick={()=>setWall(c)} className={`h-12 rounded ${wall===c? 'ring-2 ring-emerald-500':''}`} style={{ background: c }} />
          ))}
          <button onClick={()=>setWall('')} className={`h-12 rounded border border-gray-300 dark:border-gray-600 col-span-2`}>Reset</button>
        </div>
      </div>

      <p className="text-xs text-gray-500">Your preferences are saved on this device.</p>
    </div>
  )
}
