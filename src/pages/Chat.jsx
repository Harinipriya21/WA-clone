import Sidebar from '../components/Sidebar'
import NavRail from '../components/NavRail'
import ChatWindow from '../components/ChatWindow'
import MessageInput from '../components/MessageInput'
import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { initSocket } from '../lib/socket'
import { addIncoming } from '../store/messageSlice'
import { useState } from 'react'
import CallModal from '../components/CallModal'
import { makeOffer, acceptOffer, acceptAnswer, addIceCandidate, endCall, onRemoteStream, getLocalStream, getRemoteStream } from '../lib/webrtc'

export default function Chat() {
  const dispatch = useDispatch()
  const { user, token } = useSelector((s) => s.auth)
  const { current } = useSelector((s) => s.chats)
  const [socketRef, setSocketRef] = useState(null)
  const [callOpen, setCallOpen] = useState(false)
  const [callKind, setCallKind] = useState('audio')
  const [peerId, setPeerId] = useState(null)
  const [incomingFrom, setIncomingFrom] = useState(null)
  const [isTyping, setIsTyping] = useState(false)
  const [typingTimer, setTypingTimer] = useState(null)

  useEffect(() => {
    if (user && token) {
      const socket = initSocket(token, user._id)
      socket.on('message:new', (payload) => {
        dispatch(addIncoming(payload))
      })
      // Call signaling
      socket.on('call:incoming', ({ fromUserId, chatId, callType }) => {
        setIncomingFrom({ fromUserId, chatId, callType })
        setCallKind(callType)
        setCallOpen(true)
      })
      socket.on('call:offer', async ({ fromUserId, sdp }) => {
        const answer = await acceptOffer(callKind, sdp, (candidate) => {
          socket.emit('call:ice', { toUserId: fromUserId, candidate })
        })
        socket.emit('call:answer', { toUserId: fromUserId, sdp: answer })
      })
      socket.on('call:answer', async ({ fromUserId, sdp }) => {
        await acceptAnswer(sdp)
      })
      socket.on('call:ice', async ({ fromUserId, candidate }) => {
        await addIceCandidate(candidate)
      })
      socket.on('call:end', () => {
        endCall()
        setCallOpen(false)
        setIncomingFrom(null)
      })

      // Typing indicator
      socket.on('typing', ({ chatId, userId: fromId, isTyping }) => {
        if (current && chatId === current._id && fromId !== user._id) {
          setIsTyping(!!isTyping)
          if (typingTimer) clearTimeout(typingTimer)
          if (isTyping) {
            const t = setTimeout(() => setIsTyping(false), 2000)
            setTypingTimer(t)
          }
        }
      })

      setSocketRef(socket)
      return () => { socket.off('message:new') }
    }
  }, [user, token, dispatch])

  // Join chat room when current changes
  useEffect(() => {
    if (socketRef && current) {
      socketRef.emit('join:chat', { chatId: current._id })
    }
  }, [socketRef, current])

  useEffect(() => {
    onRemoteStream(() => {
      // trigger re-render to bind streams in modal video tags
      setCallOpen((v) => v)
    })
  }, [])

  const startCall = async (kind) => {
    if (!current || !socketRef) return
    const other = current.isGroup ? null : (current.members?.find(m => m._id !== user?._id))
    if (!other) return
    setPeerId(other._id)
    setCallKind(kind)
    setCallOpen(true)
    socketRef.emit('call:request', { toUserId: other._id, chatId: current._id, callType: kind })
    const offer = await makeOffer(kind, (candidate) => {
      socketRef.emit('call:ice', { toUserId: other._id, candidate })
    })
    socketRef.emit('call:offer', { toUserId: other._id, sdp: offer })
  }

  const endCallAll = () => {
    if (socketRef && peerId) socketRef.emit('call:end', { toUserId: peerId })
    endCall()
    setCallOpen(false)
    setIncomingFrom(null)
  }

  return (
    <div className="h-screen grid grid-cols-[3.5rem_20rem_1fr] bg-white dark:bg-gray-900">
      <NavRail />
      <Sidebar />
      <div className="flex flex-col min-h-0">
        <ChatWindow onCall={startCall} />
        <MessageInput />
      </div>
      <CallModal
        open={callOpen}
        kind={callKind}
        localStream={getLocalStream()}
        remoteStream={getRemoteStream()}
        onClose={endCallAll}
        incoming={incomingFrom}
      />
    </div>
  )
}
