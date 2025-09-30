import { useEffect, useMemo, useState } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import api from '../lib/api'
import { FiPhone, FiVideo, FiChevronRight, FiLink } from 'react-icons/fi'

export default function ContactProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { search } = useLocation()
  const chatId = useMemo(() => new URLSearchParams(search).get('chat'), [search])
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [media, setMedia] = useState([])
  const [links, setLinks] = useState([])

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        setLoading(true)
        const [{ data: profile }, mediaResp] = await Promise.all([
          api.get(`/users/${id}`),
          chatId ? api.get(`/messages/${chatId}/media`) : Promise.resolve({ data: { media: [], links: [] } })
        ])
        if (mounted) {
          setData(profile)
          setMedia(mediaResp.data.media || [])
          setLinks(mediaResp.data.links || [])
        }
      } catch (e) {
        setError(e?.response?.data?.message || e.message)
      } finally {
        setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [id, chatId])

  if (loading) return <div className="h-full grid place-items-center text-gray-500">Loading…</div>
  if (error) return <div className="h-full grid place-items-center text-red-600">{String(error)}</div>
  if (!data) return null

  const mediaCount = media.length + links.length
  const thumbs = media.slice(0, 12)

  return (
    <div className="h-full w-full p-6 sm:p-8 bg-white dark:bg-[#0b141a] text-gray-900 dark:text-gray-100 overflow-y-auto">
      <button onClick={() => navigate(-1)} className="text-sm text-emerald-600 mb-6">← Back</button>

      {/* Header */}
      <div className="flex items-start gap-6">
        <img src={data.profilePic || 'https://via.placeholder.com/160'} alt={data.name} className="w-24 h-24 sm:w-40 sm:h-40 rounded-full object-cover" />
        <div className="flex-1 min-w-0">
          <div className="text-xl sm:text-2xl font-semibold truncate">{data.name}</div>
          <div className="text-sm text-gray-500 mt-1">{data.online ? 'online' : (data.lastSeen ? `last seen ${new Date(data.lastSeen).toLocaleString()}` : '')}</div>
          <div className="mt-3 text-sm break-words">{data.status}</div>
          <div className="mt-4 flex items-center gap-3">
            <button className="px-3 py-2 rounded-md bg-gray-100 dark:bg-[#202c33]" title="Voice call"><FiPhone /></button>
            <button className="px-3 py-2 rounded-md bg-gray-100 dark:bg-[#202c33]" title="Video call"><FiVideo /></button>
            <button onClick={() => navigate('/')} className="px-3 py-2 rounded-md bg-emerald-600 text-white">Message</button>
          </div>
        </div>
      </div>

      {/* Media, links and docs */}
      <div className="mt-8">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-500">Media, links, and docs</div>
          <div className="text-xs text-gray-500">{mediaCount}</div>
        </div>
        {mediaCount === 0 ? (
          <div className="mt-3 text-sm text-gray-500">No media yet</div>
        ) : (
          <div className="mt-3">
            {/* Thumbnails row */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {thumbs.map((m) => (
                <div key={m._id} className="shrink-0">
                  {m.type === 'image' && m.mediaUrl && (
                    <img src={m.mediaUrl} alt={m.content || 'image'} className="w-24 h-24 object-cover rounded" />
                  )}
                  {m.type === 'video' && m.mediaUrl && (
                    <video src={m.mediaUrl} className="w-24 h-24 object-cover rounded" />
                  )}
                  {m.type === 'file' && (
                    <div className="w-24 h-24 rounded grid place-items-center bg-gray-100 dark:bg-[#202c33] text-xs">File</div>
                  )}
                </div>
              ))}
            </div>

            {/* Links */}
            {links.length > 0 && (
              <div className="mt-6">
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-2"><FiLink /> Links</div>
                <div className="space-y-2">
                  {links.slice(0, 10).map((l, i) => (
                    <a key={i} href={l.url} target="_blank" rel="noreferrer" className="block text-sm text-emerald-600 truncate">
                      {l.url}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Settings placeholders */}
      <div className="mt-8 divide-y divide-gray-200 dark:divide-[#222e35] border-t border-gray-200 dark:border-[#222e35]">
        <button className="w-full flex items-center justify-between py-3 text-left">
          <span className="text-sm">Notifications</span>
          <FiChevronRight className="text-gray-500" />
        </button>
        <button className="w-full flex items-center justify-between py-3 text-left">
          <span className="text-sm">Disappearing messages</span>
          <FiChevronRight className="text-gray-500" />
        </button>
      </div>
    </div>
  )
}
