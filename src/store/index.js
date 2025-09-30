import { configureStore } from '@reduxjs/toolkit'
import auth from './authSlice'
import chats from './chatSlice'
import messages from './messageSlice'
import contacts from './contactsSlice'

const store = configureStore({
  reducer: { auth, chats, messages, contacts },
})

export default store
