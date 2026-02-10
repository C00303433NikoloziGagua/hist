import { useState, useRef, useEffect } from 'react'
import { useStudioState, useStudioDispatch } from '../../store/StudioContext'
import { useAI } from '../../hooks/useAI'
import { useAncestorPath } from '../../hooks/useAncestors'
import type { AiChatMessage } from '../../data/types'

type Props = { nodeId: string }

export function NodeChat({ nodeId }: Props) {
  const state = useStudioState()
  const dispatch = useStudioDispatch()
  const node = state.nodes[nodeId]
  const { request, loading } = useAI()
  const ancestorPath = useAncestorPath(nodeId)
  const [input, setInput] = useState('')
  const threadRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (threadRef.current) {
      threadRef.current.scrollTop = threadRef.current.scrollHeight
    }
  }, [node?.discussion])

  if (!node) return null

  const chatHistory: AiChatMessage[] = node.discussion.map((d) => ({
    role: d.role === 'ai' ? 'assistant' : 'user',
    content: d.text,
  }))

  const handleSend = async () => {
    if (!input.trim()) return
    const userMsg = input.trim()
    setInput('')

    // Add user message
    const updatedDiscussion = [...node.discussion, { role: 'you' as const, text: userMsg }]
    dispatch({
      type: 'UPDATE_NODE',
      payload: { id: nodeId, changes: { discussion: updatedDiscussion } },
    })

    // Get AI response
    const text = await request('chat', {
      kind: node.kind,
      scope: 'summary',
      title: node.title,
      range: node.range,
      ancestorPath,
      summary: node.summary,
      draft: node.draft,
    }, {
      message: userMsg,
      chatHistory: [...chatHistory, { role: 'user', content: userMsg }],
    })

    if (text) {
      dispatch({
        type: 'UPDATE_NODE',
        payload: {
          id: nodeId,
          changes: {
            discussion: [...updatedDiscussion, { role: 'ai' as const, text }],
          },
        },
      })
    }
  }

  const clearChat = () => {
    dispatch({
      type: 'UPDATE_NODE',
      payload: { id: nodeId, changes: { discussion: [] } },
    })
  }

  return (
    <div className="phase-detail">
      <div className="card workspace-chat">
        <div className="chat-header">
          <h3>AI Discussion</h3>
          <button className="btn ghost" onClick={clearChat}>Clear</button>
        </div>

        <div className="chat">
          <div className="chat-thread" ref={threadRef}>
            {node.discussion.length === 0 && (
              <div style={{ color: 'var(--muted)', fontSize: '.85rem', padding: 8 }}>
                Start a conversation about this node. The AI will see the full ancestor context.
              </div>
            )}
            {node.discussion.map((line, i) => (
              <div key={i} className={`chat-line${line.role === 'ai' ? ' ai' : ''}`}>
                <div className="role">{line.role === 'ai' ? 'AI' : 'You'}</div>
                <p>{line.text}</p>
              </div>
            ))}
            {loading && (
              <div className="chat-line ai">
                <div className="role">AI</div>
                <p style={{ color: 'var(--muted)' }}>Thinking...</p>
              </div>
            )}
          </div>

          <div className="chat-form">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about this node..."
              onKeyDown={(e) => e.key === 'Enter' && !loading && handleSend()}
            />
            <button className="btn primary" onClick={handleSend} disabled={loading || !input.trim()}>
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
