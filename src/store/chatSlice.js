import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../lib/api'

export const fetchChats = createAsyncThunk('chats/fetch', async () => {
  const { data } = await api.get('/chats')
  return data
})

export const ensurePrivateChat = createAsyncThunk('chats/private', async (userId) => {
  const { data } = await api.post('/chats/private', { userId })
  return data
})

const slice = createSlice({
  name: 'chats',
  initialState: { items: [], current: null, status: 'idle', archivedIds: [], ui: { pinned: {}, muted: {}, unread: {} } },
  reducers: {
    setCurrentChat(state, action) { state.current = action.payload },
    upsertChat(state, action) {
      const c = action.payload
      const idx = state.items.findIndex((i) => i._id === c._id)
      if (idx >= 0) state.items[idx] = c; else state.items.unshift(c)
    },
    archiveChat(state, action) {
      const id = typeof action.payload === 'string' ? action.payload : action.payload?._id
      if (!id) return
      if (!state.archivedIds.includes(id)) state.archivedIds.push(id)
      if (state.current && state.current._id === id) state.current = null
    },
    removeChat(state, action) {
      const id = typeof action.payload === 'string' ? action.payload : action.payload?._id
      if (!id) return
      state.items = state.items.filter((c) => c._id !== id)
      state.archivedIds = state.archivedIds.filter((x) => x !== id)
      if (state.current && state.current._id === id) state.current = null
    },
    togglePinned(state, action) {
      const id = typeof action.payload === 'string' ? action.payload : action.payload?._id
      if (!id) return
      state.ui.pinned[id] = !state.ui.pinned[id]
    },
    toggleMuted(state, action) {
      const id = typeof action.payload === 'string' ? action.payload : action.payload?._id
      if (!id) return
      state.ui.muted[id] = !state.ui.muted[id]
    },
    incrementUnread(state, action) {
      const id = typeof action.payload === 'string' ? action.payload : action.payload?._id
      if (!id) return
      state.ui.unread[id] = (state.ui.unread[id] || 0) + 1
    },
    clearUnread(state, action) {
      const id = typeof action.payload === 'string' ? action.payload : action.payload?._id
      if (!id) return
      state.ui.unread[id] = 0
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchChats.pending, (s) => { s.status = 'loading' })
      .addCase(fetchChats.fulfilled, (s, { payload }) => { s.status = 'succeeded'; s.items = payload })
      .addCase(fetchChats.rejected, (s) => { s.status = 'failed' })
      .addCase(ensurePrivateChat.fulfilled, (s, { payload }) => { s.current = payload; const i = s.items.findIndex(x=>x._id===payload._id); if(i<0) s.items.unshift(payload) })
  }
})

export const { setCurrentChat, upsertChat, archiveChat, removeChat } = slice.actions
export default slice.reducer
