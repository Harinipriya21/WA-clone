import { io } from 'socket.io-client'

let socket = null

export const initSocket = (token, userId) => {
  if (socket) return socket
  socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
    transports: ['websocket'],
    auth: { userId },
    withCredentials: true,
  })
  return socket
}

export const getSocket = () => socket
