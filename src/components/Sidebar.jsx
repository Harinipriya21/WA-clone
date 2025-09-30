import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchChats, setCurrentChat } from '../store/chatSlice'
import { FiUsers, FiMessageSquare, FiMoreVertical, FiSearch, FiBellOff } from 'react-icons/fi'
import { useState } from 'react'
import ContactModal from './ContactModal'
import { useNavigate } from 'react-router-dom'

export default function Sidebar() {
  const dispatch = useDispatch()
  const { items, current, archivedIds, ui } = useSelector((s) => s.chats)
  const { user } = useSelector((s) => s.auth)
  const [contactsOpen, setContactsOpen] = useState(false)
  const navigate = useNavigate()

  useEffect(() => { dispatch(fetchChats()) }, [dispatch])

  // Static header for sidebar like WhatsApp: always show 'Chats'
  const headerName = 'Chats'
  const avatarInitial = (user?.name?.[0] || 'U')

  return (
    <div className="w-80 border-r border-gray-200 dark:border-[#222e35] flex flex-col min-h-0 bg-white dark:bg-[#111b21]">
      {/* Header */}
      <div className="px-3 py-2 flex items-center justify-between border-b border-gray-200 dark:border-[#222e35]">
        <div className="flex items-center gap-2">
          <button
            title="Profile"
            onClick={() => navigate('/settings/profile')}
            className="w-8 h-8 rounded-full bg-emerald-600 text-white grid place-items-center text-sm hover:opacity-90 focus:outline-none"
          >
            {String(avatarInitial).toUpperCase()}
          </button>
          <div className="leading-tight">
            <div className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate max-w-[9rem]">
              {headerName}
            </div>
            {/* Optional subtitle removed to match WhatsApp look */}
          </div>
        </div>
        <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
          <button title="New chat" onClick={() => setContactsOpen(true)} className="hover:text-gray-900 dark:hover:text-white"><FiMessageSquare /></button>
          <button title="Contacts" onClick={() => setContactsOpen(true)} className="hover:text-gray-900 dark:hover:text-white"><FiUsers /></button>
          <button title="Menu" className="hover:text-gray-900 dark:hover:text-white"><FiMoreVertical /></button>
        </div>
      </div>

      {/* Search */}
      <div className="px-2 py-2 border-b border-gray-200 dark:border-[#222e35]">
        <div className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-[#202c33]">
          <FiSearch />
          <input
            placeholder="Search or start a new chat"
            className="bg-transparent flex-1 outline-none placeholder-gray-500 dark:placeholder-gray-400"
          />
        </div>
      </div>

      {/* Chat list */}
      <div className="flex-1 overflow-y-auto scrollbar-sidebar">
        {items.filter((c)=> c && c._id && !archivedIds.includes(c._id)).map((c) => {
          const myId = String(user?._id || user?.id || '')
          const other = c.isGroup ? null : (c.members?.find(m => String(m._id || m.id) !== myId))
          const title = c.isGroup ? (c.name || 'Group') : (other?.name || other?.email || other?.phone || 'Chat')
          const last = c.lastMessage?.content || 'No messages yet'
          const time = c.updatedAt ? new Date(c.updatedAt).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) : ''
          const unread = (ui?.unread?.[c._id] || 0)
          const pinned = !!(ui?.pinned?.[c._id])
          const muted = !!(ui?.muted?.[c._id])
          return (
            <button
              key={c._id}
              onClick={() => c?._id && dispatch(setCurrentChat(c))}
              className={`w-full flex items-center gap-3 px-3 py-2.5 hover:bg-gray-100 dark:hover:bg-[#2a3942] ${current?._id===c._id?'bg-gray-100 dark:bg-[#2a3942]':''}`}
            >
              <div
                className="relative w-10 h-10 rounded-full bg-gray-300 dark:bg-[#2a3942] grid place-items-center text-gray-700 dark:text-gray-300 text-sm overflow-hidden"
                title={c.isGroup ? title : (other?.online ? 'Online' : (other?.lastSeen ? ('Last seen ' + new Date(other.lastSeen).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})) : ''))}
              >
                {(
                  (c.isGroup && c.groupPic) || (!c.isGroup && other?.profilePic)
                ) ? (
                  <img
                    src={c.isGroup ? c.groupPic : other?.profilePic}
                    alt={title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  (title?.[0] || 'C').toUpperCase()
                )}
                {!c.isGroup && (
                  <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 ${other?.online ? 'bg-emerald-500 border-white dark:border-[#111b21]' : 'bg-gray-400 border-white dark:border-[#111b21]'}`}></span>
                )}
              </div>
              <div className="flex-1 min-w-0 text-left border-b border-gray-200 dark:border-[#222e35] pb-2 last:border-b-0">
                <div className="flex items-center justify-between">
                  <div className="text-[13px] font-medium text-gray-900 dark:text-gray-100 truncate flex items-center gap-1">
                    {pinned && <span title="Pinned" className="text-[12px]">📌</span>}
                    <span className="truncate">{title}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {muted && <FiBellOff className="text-gray-400" title="Muted" />}
                    <div className="text-[11px] text-gray-500">{time}</div>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[12px] text-gray-600 dark:text-gray-400 truncate">{last}</div>
                  {unread > 0 && (
                    <span className="ml-2 shrink-0 inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full text-[11px] font-semibold bg-emerald-600 text-white">
                      {unread > 99 ? '99+' : unread}
                    </span>
                  )}
                </div>
              </div>
            </button>
          )
        })}
      </div>
      <ContactModal open={contactsOpen} onClose={() => setContactsOpen(false)} />
    </div>
  )
}
