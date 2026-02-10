import { useState } from 'react'
import { useStudioState, useStudioDispatch } from '../../store/StudioContext'
import { getChildren } from '../../store/selectors'
import { nodeKindLabels, nodeKindIcons } from '../../data/constants'
import type { NodeKind } from '../../data/types'
import { useAI } from '../../hooks/useAI'
import { useAncestorPath } from '../../hooks/useAncestors'

type Props = { nodeId: string }

const childKindOptions: NodeKind[] = ['topic', 'period', 'event', 'country', 'empire', 'person', 'place']

export function NodeChildren({ nodeId }: Props) {
  const state = useStudioState()
  const dispatch = useStudioDispatch()
  const node = state.nodes[nodeId]
  const children = getChildren(state, nodeId)
  const { request, loading } = useAI()
  const ancestorPath = useAncestorPath(nodeId)

  const [showForm, setShowForm] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newKind, setNewKind] = useState<NodeKind>('topic')
  const [newRange, setNewRange] = useState('')
  const [aiPrompt, setAiPrompt] = useState('')

  if (!node) return null

  const handleCreate = () => {
    if (!newTitle.trim()) return
    const id = `node-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    dispatch({
      type: 'CREATE_NODE',
      payload: { id, parentId: nodeId, kind: newKind, title: newTitle.trim(), range: newRange.trim() },
    })
    setNewTitle('')
    setNewRange('')
    setShowForm(false)
  }

  const handleAICreate = async () => {
    if (!aiPrompt.trim()) return
    const text = await request('setup', {
      kind: node.kind,
      scope: 'subphase',
      title: node.title,
      range: node.range,
      ancestorPath,
      summary: node.summary,
    }, { message: aiPrompt })

    if (text) {
      try {
        const setup = JSON.parse(text)
        const id = `node-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
        dispatch({
          type: 'CREATE_NODE',
          payload: {
            id,
            parentId: nodeId,
            kind: 'topic',
            title: setup.title || 'Untitled',
            range: setup.range || '',
            summary: setup.prompt || '',
          },
        })
        setAiPrompt('')
      } catch {
        // If JSON parse fails, create with raw text as title
        const id = `node-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
        dispatch({
          type: 'CREATE_NODE',
          payload: { id, parentId: nodeId, kind: 'topic', title: text.slice(0, 80) },
        })
      }
    }
  }

  return (
    <div className="phase-detail">
      <div className="panel-header">
        <h3>Children ({children.length})</h3>
        <div className="panel-actions">
          <button className="btn primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ Add Child'}
          </button>
        </div>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="form-field">
            <label>Kind</label>
            <select value={newKind} onChange={(e) => setNewKind(e.target.value as NodeKind)}>
              {childKindOptions.map((k) => (
                <option key={k} value={k}>{nodeKindLabels[k]}</option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label>Title</label>
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Node title..."
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            />
          </div>
          <div className="form-field">
            <label>Range (optional)</label>
            <input
              value={newRange}
              onChange={(e) => setNewRange(e.target.value)}
              placeholder="e.g. 1450-1600"
            />
          </div>
          <button className="btn primary" onClick={handleCreate}>Create</button>

          <div style={{ borderTop: '1px dashed var(--line)', marginTop: 16, paddingTop: 16 }}>
            <div className="form-field">
              <label>Or describe for AI</label>
              <input
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="e.g. Create a subtopic about trade networks..."
                onKeyDown={(e) => e.key === 'Enter' && handleAICreate()}
              />
            </div>
            <button className="btn secondary" onClick={handleAICreate} disabled={loading}>
              {loading ? 'Creating...' : 'AI Create'}
            </button>
          </div>
        </div>
      )}

      {children.length === 0 ? (
        <div className="empty-state">
          <h3>No children yet</h3>
          <p>Add child nodes to build your research tree.</p>
        </div>
      ) : (
        <div className="phase-cards">
          {children.map((child) => (
            <button
              key={child.id}
              className="phase-card"
              onClick={() => {
                dispatch({ type: 'SELECT_NODE', payload: child.id })
                dispatch({ type: 'SET_TAB', payload: 'overview' })
              }}
            >
              <div className="phase-range">
                {nodeKindIcons[child.kind]} {nodeKindLabels[child.kind]}
                {child.range ? ` / ${child.range}` : ''}
              </div>
              <h3>{child.title}</h3>
              {child.summary && (
                <p className="phase-summary">{child.summary}</p>
              )}
              {child.childIds.length > 0 && (
                <span className="chip muted" style={{ marginTop: 4 }}>
                  {child.childIds.length} children
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
