const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token')
  const res = await fetch(API + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  })
  if (res.status === 401 && token) {
    localStorage.removeItem('token')
    window.location.reload()
  }
  if (res.status === 204) return null
  const data = await res.json()
  
  if (!res.ok) {
    throw new Error(Array.isArray(data.detail) ? data.detail[0].msg : data.detail)
  }
  return data
}