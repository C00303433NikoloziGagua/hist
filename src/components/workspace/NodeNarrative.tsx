import { useState } from 'react'
import { useStudioState, useStudioDispatch } from '../../store/StudioContext'
import { useAI } from '../../hooks/useAI'
import { useAncestorPath } from '../../hooks/useAncestors'
import { snippetTags } from '../../data/constants'
import type { SnippetTag } from '../../data/types'

type Props = { nodeId: string }

export function NodeNarrative({ nodeId }: Props) {
  const state = useStudioState()
  const dispatch = useStudioDispatch()
  const node = state.nodes[nodeId]
  const { request, loading } = useAI()
  const ancestorPath = useAncestorPath(nodeId)

  const [draftText, setDraftText] = useState('')
  const [snippetDraft, setSnippetDraft] = useState('')
  const [snippetTag, setSnippetTag] = useState<SnippetTag>('evidence')
  const [highlightText, setHighlightText] = useState('')
  const [highlightNote, setHighlightNote] = useState('')

  if (!node) return null

  const handleAIDraft = async () => {
    const text = await request('draft', {
      kind: node.kind,
      scope: 'summary',
      title: node.title,
      range: node.range,
      ancestorPath,
      summary: node.summary,
      draft: node.draft,
    })
    if (text) {
      dispatch({ type: 'UPDATE_NODE', payload: { id: nodeId, changes: { draft: text } } })
    }
  }

  const handleAIEdit = async () => {
    const text = await request('edit', {
      kind: node.kind,
      scope: 'summary',
      title: node.title,
      range: node.range,
      ancestorPath,
      summary: node.summary,
      draft: node.draft,
    })
    if (text) {
      dispatch({ type: 'UPDATE_NODE', payload: { id: nodeId, changes: { draft: text } } })
    }
  }

  const saveVersion = () => {
    if (!node.draft.trim()) return
    const version = {
      id: `ver-${Date.now()}`,
      content: node.draft,
      createdAt: new Date().toISOString(),
    }
    dispatch({
      type: 'UPDATE_NODE',
      payload: { id: nodeId, changes: { narrativeVersions: [...node.narrativeVersions, version] } },
    })
  }

  const addSnippet = () => {
    if (!snippetDraft.trim()) return
    const snippet = { id: `snip-${Date.now()}`, text: snippetDraft, tag: snippetTag }
    dispatch({
      type: 'UPDATE_NODE',
      payload: { id: nodeId, changes: { narrativeSnippets: [...node.narrativeSnippets, snippet] } },
    })
    setSnippetDraft('')
  }

  const addHighlight = () => {
    if (!highlightText.trim()) return
    const h = { id: `hl-${Date.now()}`, text: highlightText, note: highlightNote }
    dispatch({
      type: 'UPDATE_NODE',
      payload: { id: nodeId, changes: { narrativeHighlights: [...node.narrativeHighlights, h] } },
    })
    setHighlightText('')
    setHighlightNote('')
  }

  return (
    <div className="phase-detail">
      {/* Draft */}
      <div className="card">
        <div className="panel-header">
          <h3>Narrative Draft</h3>
          <div className="panel-actions">
            <button className="btn secondary" onClick={handleAIDraft} disabled={loading}>
              {loading ? 'Working...' : 'AI Draft'}
            </button>
            <button className="btn secondary" onClick={handleAIEdit} disabled={loading || !node.draft}>
              AI Edit
            </button>
            <button className="btn ghost" onClick={saveVersion} disabled={!node.draft}>
              Save Version
            </button>
          </div>
        </div>
        <textarea
          className="editor"
          value={node.draft}
          onChange={(e) =>
            dispatch({ type: 'UPDATE_NODE', payload: { id: nodeId, changes: { draft: e.target.value } } })
          }
          placeholder="Write or generate a narrative draft..."
        />
      </div>

      {/* Highlights */}
      <div className="card">
        <div className="panel-header">
          <h3>Highlights ({node.narrativeHighlights.length})</h3>
        </div>
        <div className="narrative-toolbar">
          <input
            placeholder="Highlight text..."
            value={highlightText}
            onChange={(e) => setHighlightText(e.target.value)}
          />
          <input
            placeholder="Note..."
            value={highlightNote}
            onChange={(e) => setHighlightNote(e.target.value)}
          />
          <button className="btn" onClick={addHighlight}>Add</button>
        </div>
        {node.narrativeHighlights.map((h) => (
          <div key={h.id} className="tool-item">
            <strong>{h.text}</strong>
            {h.note && <span style={{ color: 'var(--muted)', marginLeft: 8 }}>{h.note}</span>}
          </div>
        ))}
      </div>

      {/* Snippets */}
      <div className="card">
        <div className="panel-header">
          <h3>Snippets ({node.narrativeSnippets.length})</h3>
        </div>
        <div className="snippet-form">
          <div className="snippet-actions">
            <input
              style={{ flex: 1 }}
              placeholder="Snippet text..."
              value={snippetDraft}
              onChange={(e) => setSnippetDraft(e.target.value)}
            />
            <select value={snippetTag} onChange={(e) => setSnippetTag(e.target.value as SnippetTag)}>
              {snippetTags.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <button className="btn" onClick={addSnippet}>Add</button>
          </div>
        </div>
        {node.narrativeSnippets.map((s) => (
          <div key={s.id} className="tool-item" style={{ marginTop: 4 }}>
            <span className="chip muted" style={{ marginRight: 8 }}>{s.tag}</span>
            {s.text}
          </div>
        ))}
      </div>

      {/* Versions */}
      {node.narrativeVersions.length > 0 && (
        <div className="card">
          <h3>Saved Versions ({node.narrativeVersions.length})</h3>
          {node.narrativeVersions.map((v) => (
            <details key={v.id} className="main-point" style={{ marginTop: 4 }}>
              <summary className="main-point-summary">
                <span>{new Date(v.createdAt).toLocaleString()}</span>
              </summary>
              <div className="main-point-body">
                <p style={{ whiteSpace: 'pre-wrap', fontSize: '.85rem' }}>{v.content}</p>
                <button
                  className="btn ghost"
                  onClick={() =>
                    dispatch({ type: 'UPDATE_NODE', payload: { id: nodeId, changes: { draft: v.content } } })
                  }
                >
                  Restore
                </button>
              </div>
            </details>
          ))}
        </div>
      )}
    </div>
  )
}
