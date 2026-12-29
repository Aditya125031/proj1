import { useState } from 'react'
import AuthPage from './Authpage'

export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem('token'))

  if (!loggedIn) return <AuthPage onLogin={() => setLoggedIn(true)} />

  function logout() {
    localStorage.removeItem('token')
    setLoggedIn(false)
  }

  return (
    <div className="p-8">
      <p>You're logged in.</p>
      <button className="underline" onClick={logout}>Log out</button>
    </div>
  )
}