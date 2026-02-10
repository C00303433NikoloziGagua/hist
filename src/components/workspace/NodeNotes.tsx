import { useState } from 'react'
import { useStudioState, useStudioDispatch } from '../../store/StudioContext'

type Props = { nodeId: string }

export function NodeNotes({ nodeId }: Props) {
  const state = useStudioState()
  const dispatch = useStudioDispatch()
  const node = state.nodes[nodeId]
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', evidence: '', source: '', status: 'Draft' })

  if (!node) return null

  const handleAdd = () => {
    if (!form.title.trim()) return
    const id = `note-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    dispatch({
      type: 'UPDATE_NODE',
      payload: { id: nodeId, changes: { notes: [...node.notes, { id, ...form }] } },
    })
    setForm({ title: '', evidence: '', source: '', status: 'Draft' })
    setShowForm(false)
  }

  const handleDelete = (noteId: string) => {
    dispatch({
      type: 'UPDATE_NODE',
      payload: { id: nodeId, changes: { notes: node.notes.filter((n) => n.id !== noteId) } },
    })
  }

  return (
    <div className="phase-detail">
      <div className="panel-header">
        <h3>Notes ({node.notes.length})</h3>
        <button className="btn primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Note'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="form-field">
            <label>Title</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Evidence</label>
            <textarea className="editor compact" value={form.evidence} onChange={(e) => setForm({ ...form, evidence: e.target.value })} />
          </div>
          <div className="form-row">
            <div className="form-field">
              <label>Source</label>
              <input value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option>Draft</option><option>Linked</option><option>Verified</option>
              </select>
            </div>
          </div>
          <button className="btn primary" onClick={handleAdd}>Add Note</button>
        </div>
      )}

      {node.notes.length === 0 ? (
        <div className="empty-state">
          <h3>No notes</h3>
          <p>Add research notes to track your findings.</p>
        </div>
      ) : (
        <div className="note-grid">
          {node.notes.map((note) => (
            <div key={note.id} className="note-card">
              <div className="source-actions">
                <button className="btn ghost icon-only" onClick={() => handleDelete(note.id)}>x</button>
              </div>
              <h4>{note.title}</h4>
              <p style={{ fontSize: '.9rem', color: 'var(--ink-secondary)' }}>{note.evidence}</p>
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <span className="chip muted">{note.source}</span>
                <span className="chip">{note.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
