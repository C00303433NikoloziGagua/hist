import { useState } from 'react'
import { useStudioState, useStudioDispatch } from '../../store/StudioContext'

type Props = { nodeId: string }

export function NodeSources({ nodeId }: Props) {
  const state = useStudioState()
  const dispatch = useStudioDispatch()
  const node = state.nodes[nodeId]
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    title: '', type: 'Document', date: '', origin: '', excerpt: '', tags: '', confidence: '',
  })

  if (!node) return null

  const handleAdd = () => {
    if (!form.title.trim()) return
    const id = `source-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    const newSource = {
      id,
      title: form.title.trim(),
      type: form.type,
      date: form.date,
      origin: form.origin,
      excerpt: form.excerpt,
      confidence: form.confidence || 'Unverified',
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
    }
    dispatch({
      type: 'UPDATE_NODE',
      payload: { id: nodeId, changes: { sources: [...node.sources, newSource] } },
    })
    setForm({ title: '', type: 'Document', date: '', origin: '', excerpt: '', tags: '', confidence: '' })
    setShowForm(false)
  }

  const handleDelete = (sourceId: string) => {
    dispatch({
      type: 'UPDATE_NODE',
      payload: { id: nodeId, changes: { sources: node.sources.filter((s) => s.id !== sourceId) } },
    })
  }

  return (
    <div className="phase-detail">
      <div className="panel-header">
        <h3>Sources ({node.sources.length})</h3>
        <button className="btn primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Source'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="form-row">
            <div className="form-field">
              <label>Title</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Type</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option>Document</option><option>Ledger</option><option>Map</option>
                <option>Letter</option><option>Speech</option><option>Register</option>
                <option>Photo</option><option>Other</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-field">
              <label>Date</label>
              <input value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} placeholder="e.g. 1486" />
            </div>
            <div className="form-field">
              <label>Origin</label>
              <input value={form.origin} onChange={(e) => setForm({ ...form, origin: e.target.value })} placeholder="e.g. Venice" />
            </div>
          </div>
          <div className="form-field">
            <label>Excerpt</label>
            <textarea className="editor compact" value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Tags (comma separated)</label>
            <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="trade, port" />
          </div>
          <button className="btn primary" onClick={handleAdd}>Add Source</button>
        </div>
      )}

      {node.sources.length === 0 ? (
        <div className="empty-state">
          <h3>No sources</h3>
          <p>Add primary sources to support your research.</p>
        </div>
      ) : (
        <div className="source-grid">
          {node.sources.map((source) => (
            <div key={source.id} className="source-card">
              <div className="source-actions">
                <button className="btn ghost icon-only" onClick={() => handleDelete(source.id)}>x</button>
              </div>
              <div className="source-meta">
                <span>{source.type}</span>
                <span>{source.date}</span>
                {source.origin && <span>{source.origin}</span>}
              </div>
              <h4>{source.title}</h4>
              <p className="source-excerpt">{source.excerpt}</p>
              <div className="source-tags">
                {source.tags.map((tag) => (
                  <span key={tag} className="source-tag">{tag}</span>
                ))}
              </div>
              {source.confidence && <div className="confidence">{source.confidence}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
