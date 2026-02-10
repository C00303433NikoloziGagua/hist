import { useState, useEffect } from 'react'
import { useStudioDispatch } from '../../store/StudioContext'
import { nodeKindLabels } from '../../data/constants'
import type { NodeKind } from '../../data/types'

const kindOptions: NodeKind[] = ['period', 'country', 'empire', 'person', 'place', 'topic', 'event']

export function CreateNodeModal() {
  const dispatch = useStudioDispatch()
  const [isOpen, setIsOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [kind, setKind] = useState<NodeKind>('period')
  const [range, setRange] = useState('')
  const [summary, setSummary] = useState('')

  useEffect(() => {
    const handler = () => setIsOpen(true)
    window.addEventListener('open-create-node-modal', handler)
    return () => window.removeEventListener('open-create-node-modal', handler)
  }, [])

  const handleCreate = () => {
    if (!title.trim()) return
    const id = `node-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    dispatch({
      type: 'CREATE_NODE',
      payload: { id, parentId: null, kind, title: title.trim(), range: range.trim(), summary: summary.trim() },
    })
    dispatch({ type: 'SET_TAB', payload: 'overview' })
    setTitle('')
    setRange('')
    setSummary('')
    setIsOpen(false)
  }

  if (!isOpen) return null

  return (
    <div className="modal-scrim" onClick={(e) => { if (e.target === e.currentTarget) setIsOpen(false) }}>
      <div className="modal">
        <div className="modal-header">
          <h2>Create Node</h2>
          <button className="modal-close" onClick={() => setIsOpen(false)}>x</button>
        </div>
        <div className="modal-body">
          <div className="form-field">
            <label>Kind</label>
            <select value={kind} onChange={(e) => setKind(e.target.value as NodeKind)}>
              {kindOptions.map((k) => <option key={k} value={k}>{nodeKindLabels[k]}</option>)}
            </select>
          </div>
          <div className="form-field">
            <label>Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Renaissance and Reformation" autoFocus />
          </div>
          <div className="form-field">
            <label>Range (optional)</label>
            <input value={range} onChange={(e) => setRange(e.target.value)} placeholder="e.g. 1450-1600" />
          </div>
          <div className="form-field">
            <label>Summary (optional)</label>
            <textarea className="editor compact" value={summary} onChange={(e) => setSummary(e.target.value)} />
          </div>
        </div>
        <div className="modal-actions">
          <button className="btn ghost" onClick={() => setIsOpen(false)}>Cancel</button>
          <button className="btn primary" onClick={handleCreate} disabled={!title.trim()}>Create</button>
        </div>
      </div>
    </div>
  )
}
