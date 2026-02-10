import { useState } from 'react'
import { useStudioState, useStudioDispatch } from '../../store/StudioContext'
import { nodeKindIcons } from '../../data/constants'
import type { Node } from '../../data/types'

type TreeNodeProps = {
  nodeId: string
  depth?: number
}

export function TreeNode({ nodeId, depth = 0 }: TreeNodeProps) {
  const state = useStudioState()
  const dispatch = useStudioDispatch()
  const node = state.nodes[nodeId]
  const [expanded, setExpanded] = useState(depth < 2)

  if (!node) return null

  const hasChildren = node.childIds.length > 0
  const isSelected = state.selectedNodeId === nodeId
  const icon = nodeKindIcons[node.kind]

  const matchesFilter = () => {
    if (!state.kindFilter && !state.searchQuery) return true
    const kindOk = !state.kindFilter || node.kind === state.kindFilter
    const textOk = !state.searchQuery || node.title.toLowerCase().includes(state.searchQuery.toLowerCase())
    if (kindOk && textOk) return true
    return node.childIds.some((cid) => {
      const child = state.nodes[cid]
      if (!child) return false
      if (!state.kindFilter || child.kind === state.kindFilter) {
        if (!state.searchQuery || child.title.toLowerCase().includes(state.searchQuery.toLowerCase())) return true
      }
      return false
    })
  }

  if (!matchesFilter()) return null

  return (
    <div className="tree-node-wrapper">
      <button
        className={`tree-node${isSelected ? ' active' : ''}`}
        style={{ paddingLeft: `${12 + depth * 16}px` }}
        onClick={() => {
          dispatch({ type: 'SELECT_NODE', payload: nodeId })
          dispatch({ type: 'SET_TAB', payload: 'overview' })
          dispatch({ type: 'SET_SIDEBAR', payload: false })
        }}
      >
        {hasChildren && (
          <span
            className={`tree-toggle${expanded ? ' open' : ''}`}
            onClick={(e) => {
              e.stopPropagation()
              setExpanded(!expanded)
            }}
          >
            v
          </span>
        )}
        {!hasChildren && <span className="tree-toggle-spacer" />}
        <span className="tree-kind-icon">{icon}</span>
        <span className="tree-title">{node.title}</span>
        {node.range && <span className="tree-range">{node.range}</span>}
      </button>
      {hasChildren && expanded && (
        <div className="tree-children">
          {node.childIds.map((childId) => (
            <TreeNode key={childId} nodeId={childId} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  )
}
