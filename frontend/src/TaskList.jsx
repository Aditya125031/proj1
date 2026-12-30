import { useEffect, useState } from 'react'
import { api } from './api'
import Board from './Board'
import Dashboard from './Dashboard'

const field = 'rounded border border-gray-300 bg-white px-2 py-1 text-sm'
const empty = { title: '', description: '', priority: 'medium', status: 'todo', due_date: '' }

const priorities = ['low', 'medium', 'high'].map((v) => <option key={v} value={v}>{v}</option>)
const statuses = [['todo', 'To Do'], ['in_progress', 'In Progress'], ['completed', 'Completed']]
  .map(([v, label]) => <option key={v} value={v}>{label}</option>)

export default function TaskList({ project }) {
  const [tasks, setTasks] = useState([])
  const [filters, setFilters] = useState({ search: '', status: '', priority: '' })
  const [form, setForm] = useState(empty)
  const [editingId, setEditingId] = useState(null)
  const [version, setVersion] = useState(0)
  const [view, setView] = useState('list')

  useEffect(() => {
    const params = new URLSearchParams()
    if (project) params.set('project_id', project.id)
    Object.entries(filters).forEach(([k, v]) => v && params.set(k, v))
    let ignore = false
    api(`/tasks?${params}`)
      .then((list) => !ignore && setTasks(list))
      .catch((err) => alert(err.message))
    return () => { ignore = true }
  }, [project, filters, version])

  const change = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const filter = (key) => (e) => setFilters({ ...filters, [key]: e.target.value })
  const reset = () => { setForm(empty); setEditingId(null) }

  async function run(action) {
    try {
      await action()
      setVersion((v) => v + 1)
    } catch (err) {
      alert(err.message)
    }
  }

  function save(e) {
    e.preventDefault()
    const body = { ...form, due_date: form.due_date || null }
    run(async () => {
      await api(editingId ? `/tasks/${editingId}` : `/projects/${project.id}/tasks`,
        { method: editingId ? 'PUT' : 'POST', body })
      reset()
    })
  }

  function edit(t) {
    setEditingId(t.id)
    setForm({ title: t.title, description: t.description || '', priority: t.priority,
      status: t.status, due_date: t.due_date || '' })
  }

  function move(id, status) {
    const task = tasks.find((t) => t.id === id)
    if (!task || task.status === status) return
    setTasks(tasks.map((t) => (t.id === id ? { ...t, status } : t)))
    run(() => api(`/tasks/${id}`, { method: 'PUT', body: { ...task, status } })
      .finally(() => setVersion((v) => v + 1)))
  }

  return (
    <div className="max-w-3xl space-y-4">
      <h2 className="text-2xl font-semibold">{project ? project.name : 'All tasks'}</h2>
      {!project && <Dashboard version={version} />}
      <button className="text-sm text-indigo-600"
        onClick={() => setView(view === 'list' ? 'board' : 'list')}>
        Switch to {view === 'list' ? 'board' : 'list'}
      </button>
      <div className="flex flex-wrap gap-2">
        <input className={field} placeholder="Search" value={filters.search} onChange={filter('search')} />
        <select className={field} value={filters.status} onChange={filter('status')}>
          <option value="">Any status</option>{statuses}
        </select>
        <select className={field} value={filters.priority} onChange={filter('priority')}>
          <option value="">Any priority</option>{priorities}
        </select>
      </div>

      {(project || editingId) && (
        <form onSubmit={save} className="flex flex-wrap gap-2 rounded border border-gray-200 p-3">
          <input className={`${field} flex-1`} placeholder="Task title" required
            value={form.title} onChange={change('title')} />
          <select className={field} value={form.priority} onChange={change('priority')}>{priorities}</select>
          <select className={field} value={form.status} onChange={change('status')}>{statuses}</select>
          <input className={field} type="date" value={form.due_date} onChange={change('due_date')} />
          <button className="rounded bg-indigo-600 px-3 text-sm text-white">
            {editingId ? 'Save' : 'Add'}
          </button>
          {editingId && <button type="button" className="text-sm" onClick={reset}>Cancel</button>}
        </form>
      )}

      {tasks.length === 0 && <p className="text-sm text-gray-500">No tasks found.</p>}
      {view === 'board' ? <Board tasks={tasks} onMove={move} onEdit={edit} /> : (
      <ul className="divide-y divide-gray-200">
        {tasks.map((t) => (
          <li key={t.id} className="flex items-center gap-3 py-2 text-sm">
            <span className="flex-1">{t.title}</span>
            <span className="text-gray-500">
              {t.priority} · {t.status.replace('_', ' ')} · {t.due_date || 'no date'}
            </span>
            <button className="text-indigo-600" onClick={() => edit(t)}>Edit</button>
            <button className="text-red-600"
              onClick={() => run(() => api(`/tasks/${t.id}`, { method: 'DELETE' }))}>
              Delete
            </button>
          </li>
        ))}
      </ul>
      )}
    </div>
  )
}