import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../lib/api'

export const fetchMessages = createAsyncThunk('messages/fetch', async (chatId) => {
  const { data } = await api.get(`/messages/${chatId}`)
  return { chatId, messages: data }
})

export const sendMessage = createAsyncThunk('messages/send', async ({ chatId, content, type = 'text', mediaUrl }) => {
  const { data } = await api.post('/messages', { chatId, content, type, mediaUrl })
  return data
})

const slice = createSlice({
  name: 'messages',
  initialState: { byChat: {}, status: 'idle' },
  reducers: {
    addIncoming(state, action) {
      const m = action.payload
      const list = state.byChat[m.chat] || []
      state.byChat[m.chat] = [...list, m]
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMessages.fulfilled, (s, { payload }) => { s.byChat[payload.chatId] = payload.messages })
      .addCase(sendMessage.fulfilled, (s, { payload }) => {
        const list = s.byChat[payload.chat] || []
        s.byChat[payload.chat] = [...list, payload]
      })
  }
})

export const { addIncoming } = slice.actions
export default slice.reducer
