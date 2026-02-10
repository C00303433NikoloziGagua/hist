import { useStudioState, useStudioDispatch } from '../../store/StudioContext'
import { useAncestors } from '../../hooks/useAncestors'
import { nodeKindLabels } from '../../data/constants'

type BreadcrumbNavProps = {
  nodeId: string
}

export function BreadcrumbNav({ nodeId }: BreadcrumbNavProps) {
  const state = useStudioState()
  const dispatch = useStudioDispatch()
  const ancestors = useAncestors(nodeId)
  const node = state.nodes[nodeId]

  if (!node) return null

  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <button
        className="breadcrumb"
        onClick={() => dispatch({ type: 'SELECT_NODE', payload: null })}
      >
        Home
      </button>
      {ancestors.map((ancestor) => (
        <span key={ancestor.id} className="breadcrumb-item">
          <span className="breadcrumb-sep">/</span>
          <button
            className="breadcrumb"
            onClick={() => dispatch({ type: 'SELECT_NODE', payload: ancestor.id })}
          >
            {ancestor.title}
          </button>
        </span>
      ))}
      <span className="breadcrumb-item">
        <span className="breadcrumb-sep">/</span>
        <span className="breadcrumb current">
          {node.title}
          <span className="chip muted" style={{ marginLeft: 6 }}>
            {nodeKindLabels[node.kind]}
          </span>
        </span>
      </span>
    </nav>
  )
}
