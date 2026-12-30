import { useEffect, useState } from 'react'
import { api } from './api'

export default function Dashboard({ version }) {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    const today = new Date().toLocaleDateString('en-CA') // YYYY-MM-DD, local time
    api(`/dashboard?today=${today}`).then(setStats).catch((err) => alert(err.message))
  }, [version])

  if (!stats) return null

  return (
    <div className="grid grid-cols-4 gap-3">
      {['total', 'completed', 'pending', 'overdue'].map((key) => (
        <div key={key} className="rounded border border-gray-200 p-3">
          <p className="text-sm capitalize text-gray-500">{key}</p>
          <p className="text-2xl font-semibold">{stats[key]}</p>
        </div>
      ))}
    </div>
  )
}