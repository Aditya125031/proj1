import { useState } from 'react'
import AuthPage from './AuthPage'
import Home from './Home'
import './App.css'

export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem('token'))

  if (!loggedIn) return <AuthPage onLogin={() => setLoggedIn(true)} />

  function logout() {
    localStorage.removeItem('token')
    setLoggedIn(false)
  }

   return <Home onLogout={logout} />
}