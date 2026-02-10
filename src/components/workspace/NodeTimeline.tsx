import { useState } from 'react'
import { useStudioState, useStudioDispatch } from '../../store/StudioContext'

type Props = { nodeId: string }

export function NodeTimeline({ nodeId }: Props) {
  const state = useStudioState()
  const dispatch = useStudioDispatch()
  const node = state.nodes[nodeId]
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ date: '', title: '', detail: '' })

  if (!node) return null

  const handleAdd = () => {
    if (!form.title.trim()) return
    dispatch({
      type: 'UPDATE_NODE',
      payload: { id: nodeId, changes: { timeline: [...node.timeline, { ...form }] } },
    })
    setForm({ date: '', title: '', detail: '' })
    setShowForm(false)
  }

  const handleDelete = (idx: number) => {
    dispatch({
      type: 'UPDATE_NODE',
      payload: { id: nodeId, changes: { timeline: node.timeline.filter((_, i) => i !== idx) } },
    })
  }

  return (
    <div className="phase-detail">
      <div className="panel-header">
        <h3>Timeline ({node.timeline.length})</h3>
        <button className="btn primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Event'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="form-row">
            <div className="form-field">
              <label>Date</label>
              <input value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} placeholder="e.g. 1453" />
            </div>
            <div className="form-field">
              <label>Title</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
          </div>
          <div className="form-field">
            <label>Detail</label>
            <textarea className="editor compact" value={form.detail} onChange={(e) => setForm({ ...form, detail: e.target.value })} />
          </div>
          <button className="btn primary" onClick={handleAdd}>Add Event</button>
        </div>
      )}

      {node.timeline.length === 0 ? (
        <div className="empty-state">
          <h3>No timeline events</h3>
          <p>Add key dates and events.</p>
        </div>
      ) : (
        <div className="timeline">
          {node.timeline.map((evt, i) => (
            <div key={i} className="timeline-event">
              <div className="timeline-date">{evt.date}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h4 className="timeline-title">{evt.title}</h4>
                  <p className="timeline-detail">{evt.detail}</p>
                </div>
                <button className="btn ghost icon-only" onClick={() => handleDelete(i)}>x</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
