import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { sendMessage } from '../store/messageSlice'
import { getSocket } from '../lib/socket'
import { FiSmile, FiPaperclip, FiMic, FiSend } from 'react-icons/fi'

export default function MessageInput() {
  const dispatch = useDispatch()
  const { current } = useSelector((s) => s.chats)
  const { user } = useSelector((s) => s.auth)
  const [text, setText] = useState('')
  let typingTimer = null
  const [showEmoji, setShowEmoji] = useState(false)
  const [recording, setRecording] = useState(false)
  const [mediaRecorder, setMediaRecorder] = useState(null)
  const [chunks, setChunks] = useState([])

  const onSend = () => {
    if (!text.trim() || !current) return
    dispatch(sendMessage({ chatId: current._id, content: text }))
    setText('')
    const socket = getSocket()
    if (socket && current) socket.emit('typing', { chatId: current._id, isTyping: false })
  }

  const onChange = (e) => {
    const value = e.target.value
    setText(value)
    const socket = getSocket()
    if (socket && current) {
      socket.emit('typing', { chatId: current._id, isTyping: true })
      if (typingTimer) clearTimeout(typingTimer)
      typingTimer = setTimeout(() => {
        socket.emit('typing', { chatId: current._id, isTyping: false })
      }, 1500)
    }
  }

  // Attachment handling
  const onPickFile = () => {
    const input = document.getElementById('file-picker')
    if (input) input.click()
  }

  const onFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file || !current) return
    const reader = new FileReader()
    reader.onload = async () => {
      const dataUrl = reader.result
      let type = 'file'
      if (file.type.startsWith('image/')) type = 'image'
      else if (file.type.startsWith('video/')) type = 'video'
      await dispatch(sendMessage({ chatId: current._id, content: file.name, type, mediaUrl: dataUrl }))
    }
    reader.readAsDataURL(file)
    // reset input to allow same file again
    e.target.value = ''
  }

  // Voice recording using MediaRecorder
  const toggleRecord = async () => {
    if (recording) {
      mediaRecorder?.stop()
      return
    }
    if (!navigator.mediaDevices?.getUserMedia) return
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const mr = new MediaRecorder(stream)
    setChunks([])
    mr.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) setChunks((c) => [...c, ev.data])
    }
    mr.onstop = async () => {
      const blob = new Blob(chunks, { type: 'audio/webm' })
      const reader = new FileReader()
      reader.onloadend = async () => {
        const dataUrl = reader.result
        if (current) await dispatch(sendMessage({ chatId: current._id, content: 'Voice message', type: 'audio', mediaUrl: dataUrl }))
      }
      reader.readAsDataURL(blob)
      stream.getTracks().forEach((t) => t.stop())
      setRecording(false)
    }
    mr.start()
    setMediaRecorder(mr)
    setRecording(true)
  }

  return (
    <div className="border-t border-gray-200 dark:border-gray-700 px-3 py-2 flex items-center gap-2 bg-white dark:bg-gray-900">
      <div className="relative">
        <button title="Emoji" onClick={()=>setShowEmoji((v)=>!v)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300">
          <FiSmile />
        </button>
        {showEmoji && (
          <div className="absolute bottom-12 left-0 z-30 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-2 w-72 max-h-56 overflow-y-auto">
            <div className="grid grid-cols-8 gap-1">
              {['😀','😁','😂','🤣','😊','😍','😘','😎','🤗','🤩','😇','🙂','🤔','😴','😢','😡','👍','👎','🙏','👏','💯','🔥','🎉','✨','❤️','💔','😜','😉','😌','🙃','🤝','👌','🤞','🙌','🤙','🤟','✌️','👀','👋','🫶','🤤','😬','😱','😅','😏','😔','😇','😴','😪','😤','😮‍💨','😲','🤯','🤒','🤕','🤧','🥳','🤠','🥲','🥰','😚','😋','😐','😶'].map((em)=> (
                <button key={em} onClick={()=>{ setText((t)=>t+em); }} className="w-8 h-8 grid place-items-center text-xl leading-none rounded hover:bg-gray-100 dark:hover:bg-gray-700">
                  {em}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      <input id="file-picker" type="file" className="hidden" onChange={onFileChange} />
      <button title="Attach" onClick={onPickFile} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300">
        <FiPaperclip />
      </button>
      <div className="flex-1">
        <input
          className="w-full rounded-full px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 outline-none"
          placeholder={(() => {
            if (!current) return 'Type a message'
            const name = current.isGroup ? current.name : (current.members?.find(m => m._id !== user?._id)?.name || 'contact')
            return `Message ${name}`
          })()}
          aria-label={(() => {
            if (!current) return 'Type a message'
            const name = current.isGroup ? current.name : (current.members?.find(m => m._id !== user?._id)?.name || 'contact')
            return `Message ${name}`
          })()}
          value={text}
          onChange={onChange}
          onKeyDown={(e) => e.key==='Enter' && onSend()}
        />
      </div>
      {!text.trim() ? (
        <button title={recording? 'Stop recording':'Record'} onClick={toggleRecord} className={`p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 ${recording? 'text-red-600':'text-gray-600 dark:text-gray-300'}`}>
          <FiMic />
        </button>
      ) : (
        <button onClick={onSend} title="Send" className="p-2 rounded-full bg-emerald-600 text-white hover:bg-emerald-700">
          <FiSend />
        </button>
      )}
    </div>
  )
}
