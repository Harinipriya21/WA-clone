import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchMessages } from '../store/messageSlice'
import { FiSearch, FiMoreVertical, FiPhone, FiVideo, FiUser, FiUsers, FiImage, FiBellOff, FiClock, FiSun, FiChevronRight } from 'react-icons/fi'
import { SiWhatsapp } from 'react-icons/si'
import { useRef } from 'react'
import { archiveChat, removeChat } from '../store/chatSlice'
import { useNavigate } from 'react-router-dom'

export default function ChatWindow({ onCall }) {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { current } = useSelector((s) => s.chats)
  const { user } = useSelector((s) => s.auth)
  const msgs = useSelector((s) => (current ? (s.messages.byChat[current._id] || []) : []))
  const listRef = useRef(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [wall, setWall] = useState(() => localStorage.getItem('chat_wall') || '')

  useEffect(() => {
    if (current && current._id) {
      dispatch(fetchMessages(current._id))
    }
  }, [dispatch, current])

  // Listen for wallpaper changes from Personalization page
  useEffect(() => {
    const handler = (e) => setWall(e.detail?.wall || '')
    document.addEventListener('wa:wallpaper:changed', handler)
    return () => document.removeEventListener('wa:wallpaper:changed', handler)
  }, [])

  // Auto scroll when messages change
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight
    }
  }, [msgs.length])

  // Helper: get other participant for 1:1 chats (define before any early return)
  const myId = String(user?._id || user?.id || '')
  const other = current && !current.isGroup
    ? (current.members?.find(m => String(m._id || m.id) !== myId))
    : null

  if (!current) {
    return (
      <div className="flex-1 grid place-items-center bg-gray-100 dark:bg-[#0b141a]">
        <div className="text-center max-w-md px-6">
          <div className="mx-auto mb-6 w-28 h-28 rounded-full grid place-items-center bg-emerald-600/10 text-emerald-500">
            <SiWhatsapp className="text-5xl" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100 mb-2">WhatsApp for Web</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Send and receive messages without keeping your phone online. Use WhatsApp on up to 4 linked devices and 1 phone at the same time.
          </p>
          <div className="mt-6 flex items-center justify-center gap-2 text-[11px] text-gray-500">
            <span className="inline-block w-1 h-1 rounded-full bg-gray-400" /> End-to-end encrypted
          </div>
        </div>
      </div>
    )
  }
  if (!current._id) return <div className="flex-1 flex items-center justify-center text-gray-500">Invalid chat selected</div>

  const toggleTheme = () => {
    const el = document.documentElement
    el.classList.toggle('dark')
    localStorage.setItem('theme', el.classList.contains('dark') ? 'dark' : 'light')
    setMenuOpen(false)
  }

  const doArchive = () => {
    if (!current) return
    dispatch(archiveChat(current._id))
    setMenuOpen(false)
  }

  const doDelete = () => {
    if (!current) return
    // Client-side removal (no server endpoint yet)
    dispatch(removeChat(current._id))
    setMenuOpen(false)
  }

  const handleSelect = (action) => {
    switch (action) {
      case 'theme':
        toggleTheme();
        break;
      case 'archive':
        doArchive();
        break;
      case 'delete':
        doDelete();
        break;
      case 'view':
        if (!current?.isGroup && other?._id) {
          navigate(`/contact/${other._id}?chat=${current._id}`)
        }
        setMenuOpen(false)
        break;
      // Placeholders for now; can be implemented later
      case 'new-group':
      case 'media':
      case 'mute':
      case 'disappearing':
      case 'more':
      default:
        setMenuOpen(false)
    }
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-gray-100 dark:bg-gray-900">
      {/* Chat header */}
      <div className="border-b border-gray-200 dark:border-gray-700 px-4 py-2 flex items-center justify-between bg-white dark:bg-gray-900 relative">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => { if (!current.isGroup && other?._id) navigate(`/contact/${other._id}?chat=${current._id}`) }}>
          <div className="w-8 h-8 rounded-full bg-emerald-600 text-white grid place-items-center text-sm">
            {(current.isGroup ? current.name?.[0] : ((other?.name?.[0]) || 'C'))?.toUpperCase()}
          </div>
          <div>
            <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">{current.isGroup ? current.name : (other?.name || 'Chat')}</div>
            <div className="text-xs text-gray-500">online</div>
          </div>
        </div>
        <div className="flex items-center gap-4 text-gray-600 dark:text-gray-300">
          {!current.isGroup && (
            <>
              <button title="Voice call" onClick={() => onCall && onCall('audio')} className="hover:text-gray-900 dark:hover:text-white"><FiPhone /></button>
              <button title="Video call" onClick={() => onCall && onCall('video')} className="hover:text-gray-900 dark:hover:text-white"><FiVideo /></button>
            </>
          )}
          <button title="Search" className="hover:text-gray-900 dark:hover:text-white"><FiSearch /></button>
          <div className="relative">
            <button title="Menu" onClick={()=>setMenuOpen((v)=>!v)} className="hover:text-gray-900 dark:hover:text-white"><FiMoreVertical /></button>
            {menuOpen && (
              <div
                className="absolute right-0 mt-2 w-64 rounded-lg shadow-xl z-40 overflow-hidden
                           bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
              >
                <div className="py-1 text-sm">
                  <button onClick={()=>handleSelect('view')} className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700">
                    <FiUser className="shrink-0" />
                    <span className="flex-1 text-left">View contact</span>
                  </button>
                  <button onClick={()=>handleSelect('search')} className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700">
                    <FiSearch className="shrink-0" />
                    <span className="flex-1 text-left">Search</span>
                  </button>
                  <button onClick={()=>handleSelect('new-group')} className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700">
                    <FiUsers className="shrink-0" />
                    <span className="flex-1 text-left">New group</span>
                  </button>
                  <button onClick={()=>handleSelect('media')} className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700">
                    <FiImage className="shrink-0" />
                    <span className="flex-1 text-left">Media, links, and docs</span>
                  </button>
                  <button onClick={()=>handleSelect('mute')} className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700">
                    <FiBellOff className="shrink-0" />
                    <span className="flex-1 text-left">Mute notifications</span>
                  </button>
                  <button onClick={()=>handleSelect('disappearing')} className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700">
                    <FiClock className="shrink-0" />
                    <span className="flex-1 text-left">Disappearing messages</span>
                  </button>
                  <button onClick={()=>handleSelect('theme')} className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700">
                    <FiSun className="shrink-0" />
                    <span className="flex-1 text-left">Chat theme</span>
                  </button>
                </div>
                <div className="border-t border-gray-200 dark:border-gray-700" />
                <div className="py-1 text-sm">
                  <button onClick={()=>handleSelect('archive')} className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700">
                    <FiChevronRight className="shrink-0 rotate-90" />
                    <span className="flex-1 text-left">Archive chat</span>
                  </button>
                  <button onClick={()=>handleSelect('delete')} className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 text-red-600">
                    <FiChevronRight className="shrink-0 rotate-90" />
                    <span className="flex-1 text-left">Delete chat</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={listRef}
        className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-chat"
        style={wall
          ? { backgroundColor: wall }
          : { backgroundImage: "url('https://images.unsplash.com/photo-1517816743773-6e0fd518b4a6?q=80&w=1000&auto=format&fit=crop')", backgroundSize: 'cover', backgroundPosition: 'center' }
        }
      >
        {msgs.map((m) => {
          const senderId = String(
            typeof m.sender === 'string'
              ? m.sender
              : (m.sender?._id || m.sender?.id || '')
          )
          const mine = myId && senderId && senderId === myId
          return (
            <div key={m._id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-lg w-fit px-3 py-2 rounded-md text-sm shadow ${mine ? 'bg-emerald-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100'}`}>
                {/* Content renderer */}
                {m.type === 'image' && m.mediaUrl ? (
                  <img src={m.mediaUrl} alt={m.content || 'image'} className="rounded max-w-xs mb-1" />
                ) : m.type === 'video' && m.mediaUrl ? (
                  <video src={m.mediaUrl} controls className="rounded max-w-xs mb-1" />
                ) : m.type === 'audio' && m.mediaUrl ? (
                  <audio src={m.mediaUrl} controls className="mb-1 max-w-xs" />
                ) : m.type === 'file' && m.mediaUrl ? (
                  <a href={m.mediaUrl} download className={`underline ${mine ? 'text-white' : 'text-emerald-700 dark:text-emerald-400'}`}>{m.content || 'Download file'}</a>
                ) : (
                  <div>{m.content}</div>
                )}
                <div className={`mt-1 text-[10px] ${mine ? 'text-emerald-100' : 'text-gray-500'}`}>{new Date(m.createdAt).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
