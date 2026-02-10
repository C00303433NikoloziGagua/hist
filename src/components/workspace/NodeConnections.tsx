import { useState } from 'react'
import { useStudioState, useStudioDispatch } from '../../store/StudioContext'
import { getNodeConnections, getAllNodes } from '../../store/selectors'
import type { ConnectionRelation } from '../../data/types'

type Props = { nodeId: string }

const relations: ConnectionRelation[] = ['relates', 'influences', 'contrasts', 'supports']

export function NodeConnections({ nodeId }: Props) {
  const state = useStudioState()
  const dispatch = useStudioDispatch()
  const connections = getNodeConnections(state, nodeId)
  const allNodes = getAllNodes(state).filter((n) => n.id !== nodeId)

  const [showForm, setShowForm] = useState(false)
  const [targetId, setTargetId] = useState('')
  const [relation, setRelation] = useState<ConnectionRelation>('relates')
  const [note, setNote] = useState('')

  const handleAdd = () => {
    if (!targetId) return
    const id = `conn-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    dispatch({
      type: 'ADD_CONNECTION',
      payload: { id, fromId: nodeId, toId: targetId, relation, note, createdAt: new Date().toISOString() },
    })
    setTargetId('')
    setNote('')
    setShowForm(false)
  }

  return (
    <div className="phase-detail">
      <div className="panel-header">
        <h3>Connections ({connections.length})</h3>
        <button className="btn primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Connection'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="form-field">
            <label>Target Node</label>
            <select value={targetId} onChange={(e) => setTargetId(e.target.value)}>
              <option value="">Select a node...</option>
              {allNodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.title} ({n.kind})
                </option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label>Relation</label>
            <select value={relation} onChange={(e) => setRelation(e.target.value as ConnectionRelation)}>
              {relations.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div className="form-field">
            <label>Note</label>
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Optional note..." />
          </div>
          <button className="btn primary" onClick={handleAdd}>Add Connection</button>
        </div>
      )}

      {connections.length === 0 ? (
        <div className="empty-state">
          <h3>No connections</h3>
          <p>Link this node to others.</p>
        </div>
      ) : (
        <div className="connection-list">
          {connections.map((conn) => {
            const otherId = conn.fromId === nodeId ? conn.toId : conn.fromId
            const other = state.nodes[otherId]
            return (
              <div key={conn.id} className="connection-item">
                <div>
                  <p className="connection-title">
                    {conn.fromId === nodeId ? '' : '← '}
                    <span
                      style={{ cursor: 'pointer', color: 'var(--accent)' }}
                      onClick={() => dispatch({ type: 'SELECT_NODE', payload: otherId })}
                    >
                      {other?.title ?? otherId}
                    </span>
                    {conn.fromId === nodeId ? ' →' : ''}
                  </p>
                  <span className="chip muted">{conn.relation}</span>
                  {conn.note && <p className="connection-note">{conn.note}</p>}
                </div>
                <button
                  className="btn ghost icon-only"
                  onClick={() => dispatch({ type: 'REMOVE_CONNECTION', payload: conn.id })}
                >
                  x
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
