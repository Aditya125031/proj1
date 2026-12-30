import { useState } from 'react'
import AuthPage from './Authpage'
import Home from './Home'

export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem('token'))

  if (!loggedIn) return <AuthPage onLogin={() => setLoggedIn(true)} />

  function logout() {
    localStorage.removeItem('token')
    setLoggedIn(false)
  }

   return <Home onLogout={logout} />
}