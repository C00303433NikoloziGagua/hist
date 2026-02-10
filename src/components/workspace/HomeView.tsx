import { useStudioState, useStudioDispatch } from '../../store/StudioContext'
import { getRootNodes } from '../../store/selectors'
import { nodeKindLabels, nodeKindIcons } from '../../data/constants'

type HomeViewProps = {
  totalNodes: number
}

export function HomeView({ totalNodes }: HomeViewProps) {
  const state = useStudioState()
  const dispatch = useStudioDispatch()
  const rootNodes = getRootNodes(state)

  const kindCounts: Record<string, number> = {}
  for (const node of Object.values(state.nodes)) {
    kindCounts[node.kind] = (kindCounts[node.kind] || 0) + 1
  }

  return (
    <div className="home-view">
      <div className="home-hero">
        <h1>History Studio</h1>
        <p className="lede">
          Build a research tree of any depth. Every node gets sources, notes, timeline, narrative tools, and AI chat.
        </p>
      </div>

      <div className="home-layout">
        <div className="home-categories">
          <h2>Root Nodes</h2>
          {rootNodes.length === 0 ? (
            <div className="empty-state">
              <h3>No nodes yet</h3>
              <p>Create your first node to get started.</p>
              <button
                className="btn primary"
                onClick={() => dispatch({ type: 'SET_COMMAND_PALETTE', payload: true })}
              >
                + Create Node
              </button>
            </div>
          ) : (
            <div className="category-grid">
              {rootNodes.map((node) => (
                <button
                  key={node.id}
                  className="category-card"
                  onClick={() => {
                    dispatch({ type: 'SELECT_NODE', payload: node.id })
                    dispatch({ type: 'SET_TAB', payload: 'overview' })
                  }}
                >
                  <div className="phase-range">
                    {nodeKindIcons[node.kind]} {nodeKindLabels[node.kind]}
                    {node.range ? ` / ${node.range}` : ''}
                  </div>
                  <h3>{node.title}</h3>
                  {node.summary && (
                    <p style={{ margin: 0, color: 'var(--muted)', fontSize: '.85rem' }}>
                      {node.summary.slice(0, 120)}
                      {node.summary.length > 120 ? '...' : ''}
                    </p>
                  )}
                  {node.childIds.length > 0 && (
                    <span className="chip muted" style={{ marginTop: 8 }}>
                      {node.childIds.length} children
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="home-rail">
          <div className="card home-actions">
            <h3 style={{ margin: '0 0 12px' }}>Quick Actions</h3>
            <div className="home-action-group">
              <button
                className="btn primary"
                onClick={() => {
                  const event = new CustomEvent('open-create-node-modal')
                  window.dispatchEvent(event)
                }}
              >
                + Create Node
              </button>
              <button
                className="btn secondary"
                onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR' })}
              >
                Browse Tree
              </button>
            </div>
          </div>

          <div className="card">
            <h3 style={{ margin: '0 0 12px' }}>Statistics</h3>
            <div className="quick-stats">
              <div className="stat-mini">
                <span className="stat-mini-value">{totalNodes}</span>
                <span className="stat-mini-label">Total Nodes</span>
              </div>
              <div className="stat-mini">
                <span className="stat-mini-value">{rootNodes.length}</span>
                <span className="stat-mini-label">Root Nodes</span>
              </div>
              <div className="stat-mini">
                <span className="stat-mini-value">{state.connections.length}</span>
                <span className="stat-mini-label">Connections</span>
              </div>
              <div className="stat-mini">
                <span className="stat-mini-value">
                  {Object.keys(kindCounts).length}
                </span>
                <span className="stat-mini-label">Node Types</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
