import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import api from '../../lib/api'
import { setUser } from '../../store/authSlice'
import { FiEdit2 } from 'react-icons/fi'

export default function ProfilePanel() {
  const dispatch = useDispatch()
  const { user } = useSelector((s) => s.auth)
  const [name, setName] = useState(user?.name || '')
  const [about, setAbout] = useState(user?.status || user?.bio || '')
  const [pic, setPic] = useState(user?.profilePic || '')
  const [dpPrivacy, setDpPrivacy] = useState(user?.dpPrivacy || 'contacts')
  const [saving, setSaving] = useState(false)

  const onPick = () => document.getElementById('pfp-input')?.click()
  const onFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setPic(reader.result)
    reader.readAsDataURL(file)
  }

  const onSave = async () => {
    try {
      setSaving(true)
      const { data } = await api.put('/users/me', { name, profilePic: pic, status: about, bio: about, dpPrivacy })
      dispatch(setUser(data))
    } finally {
      setSaving(false)
    }
  }

  const onLogout = () => {
    dispatch({ type: 'auth/logout' })
    window.location.href = '/login'
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white dark:bg-[#111b21] rounded-xl shadow border border-gray-200 dark:border-[#222e35] p-6">
        <div className="flex items-center gap-4">
          <div className="relative">
            <img src={pic || 'https://via.placeholder.com/128'} alt="avatar" className="w-24 h-24 rounded-full object-cover" />
            <button onClick={onPick} className="absolute bottom-0 right-0 text-xs bg-emerald-600 text-white px-2 py-1 rounded-full">Change</button>
            <input id="pfp-input" type="file" accept="image/*" className="hidden" onChange={onFile} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{name || 'Your name'}</h2>
              <button onClick={()=>document.getElementById('name-input')?.focus()} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"><FiEdit2 /></button>
            </div>
            <div className="text-sm text-gray-500">About</div>
          </div>
        </div>
        <div className="mt-6 grid gap-4">
          <div>
            <label className="text-sm text-gray-600 dark:text-gray-300">Display name</label>
            <input id="name-input" value={name} onChange={(e)=>setName(e.target.value)} className="mt-1 w-full rounded-md bg-gray-100 dark:bg-[#202c33] text-gray-900 dark:text-gray-100 px-3 py-2 outline-none" />
          </div>
          <div>
            <label className="text-sm text-gray-600 dark:text-gray-300">About</label>
            <input value={about} onChange={(e)=>setAbout(e.target.value)} className="mt-1 w-full rounded-md bg-gray-100 dark:bg-[#202c33] text-gray-900 dark:text-gray-100 px-3 py-2 outline-none" />
          </div>
          <div>
            <label className="text-sm text-gray-600 dark:text-gray-300">Profile photo privacy</label>
            <select value={dpPrivacy} onChange={(e)=>setDpPrivacy(e.target.value)} className="mt-1 w-full rounded-md bg-gray-100 dark:bg-[#202c33] text-gray-900 dark:text-gray-100 px-3 py-2 outline-none">
              <option value="everyone">Everyone</option>
              <option value="contacts">My Contacts</option>
              <option value="nobody">Nobody</option>
            </select>
          </div>
        </div>
        <hr className="my-6 border-gray-200 dark:border-[#222e35]" />
        <div className="flex items-center justify-between">
          <button onClick={onLogout} className="px-4 py-2 rounded-md bg-gray-200 dark:bg-[#202c33] text-gray-800 dark:text-gray-100">Log out</button>
          <button onClick={onSave} disabled={saving} className="px-4 py-2 rounded-md bg-emerald-600 text-white disabled:opacity-50">{saving? 'Saving...':'Save changes'}</button>
        </div>
        <p className="text-xs text-gray-500 mt-3">Chat history on this computer will be cleared when you log out.</p>
      </div>
    </div>
  )
}
