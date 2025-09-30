import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { registerThunk } from '../store/authSlice'
import { Link, useNavigate } from 'react-router-dom'

export default function Register() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { status, error } = useSelector((s) => s.auth)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPw] = useState('')

  const onSubmit = async (e) => {
    e.preventDefault()
    const res = await dispatch(registerThunk({ name, email, phone, password }))
    if (res.meta.requestStatus === 'fulfilled') navigate('/')
  }

  return (
    <div className="min-h-screen grid place-items-center bg-gray-50 dark:bg-gray-900">
      <form onSubmit={onSubmit} className="w-full max-w-sm bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
        <h1 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100">Register</h1>
        <input className="w-full mb-3 px-3 py-2 rounded bg-gray-100 dark:bg-gray-700" placeholder="Name" value={name} onChange={(e)=>setName(e.target.value)} />
        <input className="w-full mb-3 px-3 py-2 rounded bg-gray-100 dark:bg-gray-700" placeholder="Email" value={email} onChange={(e)=>setEmail(e.target.value)} />
        <input className="w-full mb-3 px-3 py-2 rounded bg-gray-100 dark:bg-gray-700" placeholder="Phone" value={phone} onChange={(e)=>setPhone(e.target.value)} />
        <input type="password" className="w-full mb-3 px-3 py-2 rounded bg-gray-100 dark:bg-gray-700" placeholder="Password" value={password} onChange={(e)=>setPw(e.target.value)} />
        {error && <div className="text-red-500 text-sm mb-2">{String(error)}</div>}
        <button disabled={status==='loading'} className="w-full bg-green-600 text-white py-2 rounded">{status==='loading'?'Loading...':'Register'}</button>
        <div className="text-sm mt-3 text-gray-600 dark:text-gray-300">Have an account? <Link to="/login" className="text-green-600">Login</Link></div>
      </form>
    </div>
  )
}
