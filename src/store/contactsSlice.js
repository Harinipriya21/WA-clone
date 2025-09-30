import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../lib/api'

export const searchContacts = createAsyncThunk('contacts/search', async (q) => {
  const { data } = await api.get(`/users/search?q=${encodeURIComponent(q)}`)
  return data
})

export const addContact = createAsyncThunk('contacts/add', async (emailOrPhone) => {
  const { data } = await api.post('/users/contacts', { emailOrPhone })
  return data
})

export const loadContacts = createAsyncThunk('contacts/load', async () => {
  const { data } = await api.get('/users/contacts')
  return data
})

const slice = createSlice({
  name: 'contacts',
  initialState: { items: [], results: [], status: 'idle', error: null },
  reducers: {
    clearResults(state) { state.results = [] }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadContacts.fulfilled, (s, { payload }) => { s.items = payload })
      .addCase(searchContacts.pending, (s) => { s.status = 'loading' })
      .addCase(searchContacts.fulfilled, (s, { payload }) => { s.status = 'succeeded'; s.results = payload })
      .addCase(searchContacts.rejected, (s, a) => { s.status = 'failed'; s.error = a.error.message })
      .addCase(addContact.fulfilled, (s, { payload }) => { s.items = payload })
  }
})

export const { clearResults } = slice.actions
export default slice.reducer
