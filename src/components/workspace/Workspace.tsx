import { useStudioState, useStudioDispatch } from '../../store/StudioContext'
import { workspaceTabs } from '../../data/constants'
import { BreadcrumbNav } from '../layout/BreadcrumbNav'
import { NodeOverview } from './NodeOverview'
import { NodeChildren } from './NodeChildren'
import { NodeSources } from './NodeSources'
import { NodeNotes } from './NodeNotes'
import { NodeTimeline } from './NodeTimeline'
import { NodeNarrative } from './NodeNarrative'
import { NodeConnections } from './NodeConnections'
import { NodeChat } from './NodeChat'

export function Workspace() {
  const state = useStudioState()
  const dispatch = useStudioDispatch()
  const nodeId = state.selectedNodeId
  const node = nodeId ? state.nodes[nodeId] : null

  if (!node || !nodeId) {
    return (
      <div className="empty-state">
        <h3>No node selected</h3>
        <p>Select a node from the sidebar or create a new one.</p>
      </div>
    )
  }

  const renderTab = () => {
    switch (state.activeTab) {
      case 'overview': return <NodeOverview nodeId={nodeId} />
      case 'children': return <NodeChildren nodeId={nodeId} />
      case 'sources': return <NodeSources nodeId={nodeId} />
      case 'notes': return <NodeNotes nodeId={nodeId} />
      case 'timeline': return <NodeTimeline nodeId={nodeId} />
      case 'narrative': return <NodeNarrative nodeId={nodeId} />
      case 'connections': return <NodeConnections nodeId={nodeId} />
      case 'chat': return <NodeChat nodeId={nodeId} />
      default: return <NodeOverview nodeId={nodeId} />
    }
  }

  return (
    <div className="workspace-view">
      <BreadcrumbNav nodeId={nodeId} />

      <div className="phase-tabs">
        {workspaceTabs.map((tab) => (
          <button
            key={tab.id}
            className={`phase-tab${state.activeTab === tab.id ? ' active' : ''}`}
            onClick={() => dispatch({ type: 'SET_TAB', payload: tab.id })}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="phase-panel">
        {renderTab()}
      </div>
    </div>
  )
}
