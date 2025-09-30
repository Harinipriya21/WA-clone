import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { addContact, loadContacts, searchContacts, clearResults } from '../store/contactsSlice'
import { useNavigate } from 'react-router-dom'
import { ensurePrivateChat } from '../store/chatSlice'

export default function ContactModal({ open, onClose }) {
  const dispatch = useDispatch()
  const { items, results, status, error } = useSelector((s) => s.contacts)
  const { user } = useSelector((s) => s.auth)
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [localError, setLocalError] = useState('')

  useEffect(() => {
    if (!open) return
    dispatch(loadContacts())
    dispatch(clearResults())
    setQuery('')
    setLocalError('')
  }, [open, dispatch])

  if (!open) return null

  const onSearch = (e) => {
    const v = e.target.value
    setQuery(v)
    if (v.trim().length > 0) dispatch(searchContacts(v))
    else dispatch(clearResults())
  }

  const onAdd = async (contact) => {
    const emailOrPhone = contact.email || contact.phone
    const res = await dispatch(addContact(emailOrPhone))
    if (res.meta.requestStatus === 'rejected') {
      setLocalError(res.payload || 'Failed to add contact')
      return
    }
    onClose?.()
  }

  const onAddByInput = async () => {
    if (!query.trim()) return
    const res = await dispatch(addContact(query.trim()))
    if (res.meta.requestStatus === 'rejected') {
      setLocalError(res.payload || 'Failed to add contact')
      return
    }
    onClose?.()
  }

  const onStartChat = async (contact) => {
    if (!contact?._id) return
    if (user?._id && String(contact._id) === String(user._id)) {
      setLocalError("You can't start a chat with yourself")
      return
    }
    const res = await dispatch(ensurePrivateChat(contact._id))
    if (res.meta.requestStatus === 'fulfilled') {
      onClose?.()
      navigate('/')
    }
  }

  const filteredMyContacts = items.filter((u) => {
    if (!query.trim()) return true
    const q = query.trim().toLowerCase()
    return (
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      (u.phone || '').includes(q)
    )
  })

  return (
    <div className="fixed inset-0 z-50 bg-black/50 grid place-items-center p-4">
      <div className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-lg shadow-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <div className="font-semibold text-gray-800 dark:text-gray-100">Contacts</div>
          <button onClick={onClose} className="text-sm text-gray-600 dark:text-gray-300 hover:underline">Close</button>
        </div>
        <div className="p-4 space-y-3">
          <div className="flex gap-2">
            <input value={query} onChange={onSearch} placeholder="Search by name/email/phone or type to add" className="flex-1 px-3 py-2 rounded bg-gray-100 dark:bg-gray-800 outline-none" />
            <button onClick={onAddByInput} className="px-3 py-2 rounded bg-emerald-600 text-white">Add</button>
          </div>
          {(localError || error) && (
            <div className="text-xs text-red-600">{localError || error}</div>
          )}

          <div className="text-xs text-gray-500">Results</div>
          <div className="max-h-48 overflow-auto divide-y divide-gray-200 dark:divide-gray-800">
            {status==='loading' && <div className="p-3 text-sm text-gray-500">Searching...</div>}
            {status!=='loading' && results.length===0 && query.trim() && (
              <div className="p-3 text-sm text-gray-500">No users found for "{query}"</div>
            )}
            {results.map((u) => (
              <div key={u._id} className="flex items-center justify-between px-2 py-2">
                <div>
                  <div className="text-sm text-gray-900 dark:text-gray-100">{u.name}</div>
                  <div className="text-xs text-gray-500">{u.email} {u.phone?`• ${u.phone}`:''}</div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => onStartChat(u)} className="px-3 py-1 text-sm rounded bg-emerald-600 text-white hover:opacity-90">Chat</button>
                  <button onClick={() => onAdd(u)} className="px-3 py-1 text-sm rounded bg-emerald-600 text-white">Add</button>
                </div>
              </div>
            ))}
          </div>

          <div className="text-xs text-gray-500">My Contacts</div>
          <div className="max-h-48 overflow-auto divide-y divide-gray-200 dark:divide-gray-800">
            {filteredMyContacts.length===0 && (
              <div className="p-3 text-sm text-gray-500">{query.trim() ? 'No contacts match your search' : 'No contacts yet. Search and click Add to add someone.'}</div>
            )}
            {filteredMyContacts.map((u) => (
              <div key={u._id} className="flex items-center justify-between px-2 py-2">
                <div>
                  <div className="text-sm text-gray-900 dark:text-gray-100">{u.name}</div>
                  <div className="text-xs text-gray-500">{u.email} {u.phone?`• ${u.phone}`:''}</div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => onStartChat(u)} className="px-3 py-1 text-sm rounded bg-emerald-600 text-white hover:opacity-90">Chat</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
