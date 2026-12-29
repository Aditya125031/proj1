import { useState } from 'react'
import { api } from './api'

export default function AuthPage({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      const body = { email, password }
      if (isRegister) await api('/auth/register', { method: 'POST', body })
      const data = await api('/auth/login', { method: 'POST', body })
      localStorage.setItem('token', data.access_token)
      onLogin()
    } catch (err) {
      setError(err.message)
    }
  }

    const input = 'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200'

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <form onSubmit={handleSubmit} className="w-80 space-y-3 rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <h1 className="text-center text-2xl font-semibold text-gray-900">TaskFlow</h1>
        <input className={input} type="email" placeholder="Email" required
          value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className={input} type="password" placeholder="Password" required minLength={8}
          value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="w-full rounded-lg bg-indigo-600 py-2 font-medium text-white hover:bg-indigo-700">
          {isRegister ? 'Create account' : 'Log in'}
        </button>
        <button type="button" className="w-full text-sm text-indigo-600 hover:underline"
          onClick={() => setIsRegister(!isRegister)}>
          {isRegister ? 'Have an account? Log in' : 'New here? Register'}
        </button>
      </form>
    </div>
  )
}