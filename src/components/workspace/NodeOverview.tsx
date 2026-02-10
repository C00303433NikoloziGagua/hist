import { useState } from 'react'
import { useStudioState, useStudioDispatch } from '../../store/StudioContext'
import { nodeKindLabels } from '../../data/constants'
import { useAI } from '../../hooks/useAI'
import { useAncestorPath } from '../../hooks/useAncestors'

type Props = { nodeId: string }

export function NodeOverview({ nodeId }: Props) {
  const state = useStudioState()
  const dispatch = useStudioDispatch()
  const node = state.nodes[nodeId]
  const { request, loading } = useAI()
  const ancestorPath = useAncestorPath(nodeId)
  const [editing, setEditing] = useState<string | null>(null)
  const [editValue, setEditValue] = useState('')

  if (!node) return null

  const saveField = (field: string) => {
    dispatch({ type: 'UPDATE_NODE', payload: { id: nodeId, changes: { [field]: editValue } } })
    setEditing(null)
  }

  const handleAIDraft = async () => {
    const text = await request('draft', {
      kind: node.kind,
      scope: 'summary',
      title: node.title,
      range: node.range,
      ancestorPath,
      summary: node.summary,
    })
    if (text) {
      dispatch({ type: 'UPDATE_NODE', payload: { id: nodeId, changes: { summary: text } } })
    }
  }

  const handleAIOverview = async () => {
    const text = await request('overview', {
      kind: node.kind,
      scope: 'summary',
      title: node.title,
      range: node.range,
      ancestorPath,
      summary: node.summary,
    })
    if (text) {
      dispatch({ type: 'UPDATE_NODE', payload: { id: nodeId, changes: { webOverview: text } } })
    }
  }

  return (
    <div className="phase-detail">
      {/* Hero */}
      <div className="phase-hero">
        <div>
          <div className="phase-meta-row">
            <span className="chip">{nodeKindLabels[node.kind]}</span>
            {node.range && <span className="chip muted">{node.range}</span>}
            {node.tags.map((tag) => (
              <span key={tag} className="chip muted">{tag}</span>
            ))}
          </div>
          {editing === 'title' ? (
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <input
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && saveField('title')}
                autoFocus
              />
              <button className="btn" onClick={() => saveField('title')}>Save</button>
              <button className="btn ghost" onClick={() => setEditing(null)}>Cancel</button>
            </div>
          ) : (
            <h2
              style={{ cursor: 'pointer' }}
              onClick={() => { setEditing('title'); setEditValue(node.title) }}
            >
              {node.title}
            </h2>
          )}
        </div>
        <div className="phase-meta-actions">
          <button className="btn phase-action secondary" onClick={handleAIDraft} disabled={loading}>
            {loading ? 'Working...' : 'AI Draft'}
          </button>
          <button className="btn phase-action secondary" onClick={handleAIOverview} disabled={loading}>
            {loading ? 'Working...' : 'AI Overview'}
          </button>
          <button
            className="btn phase-action danger"
            onClick={() => {
              if (confirm(`Delete "${node.title}" and all children?`)) {
                dispatch({ type: 'DELETE_NODE', payload: nodeId })
              }
            }}
          >
            Delete
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="card">
        <div className="panel-header">
          <h3>Summary</h3>
          <button
            className="btn ghost"
            onClick={() => { setEditing('summary'); setEditValue(node.summary) }}
          >
            Edit
          </button>
        </div>
        {editing === 'summary' ? (
          <div>
            <textarea
              className="editor"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
            />
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <button className="btn primary" onClick={() => saveField('summary')}>Save</button>
              <button className="btn ghost" onClick={() => setEditing(null)}>Cancel</button>
            </div>
          </div>
        ) : (
          <p style={{ color: node.summary ? 'var(--ink-secondary)' : 'var(--muted)' }}>
            {node.summary || 'No summary yet. Click Edit or use AI Draft.'}
          </p>
        )}
      </div>

      {/* Web Overview */}
      {node.webOverview && (
        <div className="card">
          <h3>Web Overview</h3>
          <p style={{ color: 'var(--ink-secondary)' }}>{node.webOverview}</p>
          {node.webSources.length > 0 && (
            <ul className="source-list">
              {node.webSources.map((src, i) => (
                <li key={i}>{src}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Themes & Questions */}
      {(node.themes.length > 0 || node.questions.length > 0) && (
        <div className="panel-grid two-col">
          {node.themes.length > 0 && (
            <div className="card">
              <h3>Themes</h3>
              <div className="chip-row">
                {node.themes.map((t) => (
                  <span key={t} className="chip">{t}</span>
                ))}
              </div>
            </div>
          )}
          {node.questions.length > 0 && (
            <div className="card">
              <h3>Questions</h3>
              <ul style={{ paddingLeft: 16, margin: 0 }}>
                {node.questions.map((q, i) => (
                  <li key={i} style={{ fontSize: '.9rem', color: 'var(--ink-secondary)', marginBottom: 4 }}>{q}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Main Points */}
      {node.mainPoints.length > 0 && (
        <div className="card">
          <h3>Main Points</h3>
          <div className="main-points">
            {node.mainPoints.map((mp) => (
              <details key={mp.id} className="main-point">
                <summary className="main-point-summary">
                  <span>{mp.title}</span>
                </summary>
                <div className="main-point-body">
                  <p style={{ margin: 0, fontSize: '.9rem', color: 'var(--ink-secondary)' }}>{mp.description}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
