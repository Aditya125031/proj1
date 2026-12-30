const columns = [['todo', 'To Do'], ['in_progress', 'In Progress'], ['completed', 'Completed']]

export default function Board({ tasks, onMove, onEdit }) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {columns.map(([status, label]) => (
        <div key={status} className="min-h-64 rounded bg-gray-100 p-2"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => onMove(Number(e.dataTransfer.getData('text/plain')), status)}>
          <h3 className="mb-2 text-sm font-semibold">{label}</h3>
          {tasks.filter((t) => t.status === status).map((t) => (
            <div key={t.id} draggable
              onDragStart={(e) => e.dataTransfer.setData('text/plain', t.id)}
              className="mb-2 cursor-grab rounded border border-gray-200 bg-white p-2 text-sm">
              <p>{t.title}</p>
              <p className="text-gray-500">{t.priority} · {t.due_date || 'no date'}</p>
              <button className="text-indigo-600" onClick={() => onEdit(t)}>Edit</button>
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}