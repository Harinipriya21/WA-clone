import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../lib/api'

export const loginThunk = createAsyncThunk('auth/login', async ({ emailOrPhone, password }, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/login', { emailOrPhone, password })
    return data
  } catch (err) {
    const msg = err?.response?.data?.message || err.message || 'Login failed'
    return rejectWithValue(msg)
  }
})

export const registerThunk = createAsyncThunk('auth/register', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/register', payload)
    return data
  } catch (err) {
    const msg = err?.response?.data?.message || err.message || 'Registration failed'
    return rejectWithValue(msg)
  }
})

const slice = createSlice({
  name: 'auth',
  initialState: { user: null, token: null, status: 'idle', error: null },
  reducers: {
    initFromStorage(state) {
      const token = localStorage.getItem('token')
      const user = localStorage.getItem('user')
      if (token && user) {
        state.token = token
        state.user = JSON.parse(user)
      }
    },
    logout(state) {
      state.user = null
      state.token = null
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    },
    setUser(state, action) {
      state.user = action.payload
      localStorage.setItem('user', JSON.stringify(action.payload))
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginThunk.pending, (state) => { state.status = 'loading' })
      .addCase(loginThunk.fulfilled, (state, { payload }) => {
        state.status = 'succeeded'
        state.user = payload.user
        state.token = payload.token
        localStorage.setItem('token', payload.token)
        localStorage.setItem('user', JSON.stringify(payload.user))
      })
      .addCase(loginThunk.rejected, (state, action) => { state.status = 'failed'; state.error = action.payload || action.error.message })
      .addCase(registerThunk.pending, (state) => { state.status = 'loading' })
      .addCase(registerThunk.fulfilled, (state, { payload }) => {
        state.status = 'succeeded'
        state.user = payload.user
        state.token = payload.token
        localStorage.setItem('token', payload.token)
        localStorage.setItem('user', JSON.stringify(payload.user))
      })
      .addCase(registerThunk.rejected, (state, action) => { state.status = 'failed'; state.error = action.payload || action.error.message })
  }
})

export const { initFromStorage, logout, setUser } = slice.actions
export default slice.reducer
