import { useEffect, useState } from 'react'
import { api } from './api'
import TaskList from './TaskList'

function NameForm({ placeholder, onAdd }) {
  const [name, setName] = useState('')
  async function submit(e) {
    e.preventDefault()
    try {
      await onAdd(name)
      setName('')
    } catch (err) {
      alert(err.message)
    }
  }
  return (
    <form onSubmit={submit}>
      <input className="w-full rounded border border-gray-300 bg-white px-2 py-1 text-sm"
        placeholder={placeholder} required value={name}
        onChange={(e) => setName(e.target.value)} />
    </form>
  )
}

export default function Home({ onLogout }) {
  const [workspaces, setWorkspaces] = useState([])
  const [workspaceId, setWorkspaceId] = useState('')
  const [projects, setProjects] = useState([])
  const [project, setProject] = useState(null)

  useEffect(() => {
    api('/workspaces').then((list) => {
      setWorkspaces(list)
      if (list[0]) setWorkspaceId(list[0].id)
    }).catch((err) => alert(err.message))
  }, [])

  useEffect(() => {
    setProjects([])
    setProject(null)
    if (!workspaceId) return
    let ignore = false
    api(`/workspaces/${workspaceId}/projects`)
      .then((list) => !ignore && setProjects(list))
      .catch((err) => alert(err.message))
    return () => { ignore = true }
  }, [workspaceId])

  async function addWorkspace(name) {
    const w = await api('/workspaces', { method: 'POST', body: { name } })
    setWorkspaces((old) => [...old, w])
    setWorkspaceId(w.id)
  }

  async function addProject(name) {
    const p = await api(`/workspaces/${workspaceId}/projects`, { method: 'POST', body: { name } })
    setProjects((old) => [...old, p])
    setProject(p)
  }

  const item = (active) =>
    `block w-full rounded px-2 py-1 text-left text-sm ${active ? 'bg-gray-200 font-medium' : 'hover:bg-gray-100'}`

  return (
    <div className="flex min-h-screen bg-white text-gray-900">
      <aside className="w-60 space-y-3 border-r border-gray-200 bg-gray-50 p-4">
        <h1 className="text-lg font-semibold">TaskFlow</h1>
        <select className="w-full rounded border border-gray-300 bg-white p-1 text-sm"
          value={workspaceId} onChange={(e) => setWorkspaceId(Number(e.target.value))}>
          {workspaces.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
        <NameForm placeholder="+ New workspace" onAdd={addWorkspace} />
        <button className={item(!project)} onClick={() => setProject(null)}>All tasks</button>
        {projects.map((p) => (
          <button key={p.id} className={item(project?.id === p.id)} onClick={() => setProject(p)}>
            {p.name}
          </button>
        ))}
        {workspaceId && <NameForm placeholder="+ New project" onAdd={addProject} />}
        <button className="text-sm text-gray-500 underline" onClick={onLogout}>Log out</button>
      </aside>
      <main className="flex-1 p-8">
        <TaskList key={project?.id ?? 'all'} project={project} />
      </main>
    </div>
  )
}