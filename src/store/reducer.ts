import type { StudioState, Node } from '../data/types'
import type { StudioAction } from './actions'

function removeFromParent(state: StudioState, nodeId: string): StudioState {
  const node = state.nodes[nodeId]
  if (!node) return state
  const nodes = { ...state.nodes }
  let rootIds = state.rootIds

  if (node.parentId && nodes[node.parentId]) {
    const parent = { ...nodes[node.parentId] }
    parent.childIds = parent.childIds.filter((id) => id !== nodeId)
    parent.updatedAt = new Date().toISOString()
    nodes[node.parentId] = parent
  } else {
    rootIds = rootIds.filter((id) => id !== nodeId)
  }
  return { ...state, nodes, rootIds }
}

function deleteNodeRecursive(nodes: Record<string, Node>, nodeId: string): Record<string, Node> {
  const node = nodes[nodeId]
  if (!node) return nodes
  const updated = { ...nodes }
  for (const childId of node.childIds) {
    const result = deleteNodeRecursive(updated, childId)
    Object.assign(updated, result)
  }
  delete updated[nodeId]
  return updated
}

export function studioReducer(state: StudioState, action: StudioAction): StudioState {
  switch (action.type) {
    case 'LOAD_STATE':
      return {
        ...state,
        nodes: action.payload.nodes,
        rootIds: action.payload.rootIds,
        connections: action.payload.connections,
      }

    case 'SELECT_NODE':
      return { ...state, selectedNodeId: action.payload }

    case 'SET_TAB':
      return { ...state, activeTab: action.payload }

    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarOpen: !state.sidebarOpen }

    case 'SET_SIDEBAR':
      return { ...state, sidebarOpen: action.payload }

    case 'SET_KIND_FILTER':
      return { ...state, kindFilter: action.payload }

    case 'SET_SEARCH':
      return { ...state, searchQuery: action.payload }

    case 'SET_THEME':
      return { ...state, theme: action.payload }

    case 'TOGGLE_COMMAND_PALETTE':
      return { ...state, commandPaletteOpen: !state.commandPaletteOpen }

    case 'SET_COMMAND_PALETTE':
      return { ...state, commandPaletteOpen: action.payload }

    case 'CREATE_NODE': {
      const now = new Date().toISOString()
      const { id, parentId, kind, title, range, summary } = action.payload
      const node: Node = {
        id,
        parentId,
        kind,
        title,
        range: range ?? '',
        summary: summary ?? '',
        tags: [],
        draft: '',
        readingText: '',
        focusPoints: [],
        prompt: '',
        webOverview: '',
        webSources: [],
        themes: [],
        questions: [],
        sources: [],
        notes: [],
        timeline: [],
        narrativeHighlights: [],
        narrativeSnippets: [],
        narrativeVersions: [],
        discussion: [],
        mainPoints: [],
        childIds: [],
        createdAt: now,
        updatedAt: now,
      }
      const nodes = { ...state.nodes, [id]: node }
      let rootIds = state.rootIds

      if (parentId && nodes[parentId]) {
        const parent = { ...nodes[parentId] }
        parent.childIds = [...parent.childIds, id]
        parent.updatedAt = now
        nodes[parentId] = parent
      } else {
        rootIds = [...rootIds, id]
      }

      return { ...state, nodes, rootIds, selectedNodeId: id }
    }

    case 'UPDATE_NODE': {
      const { id, changes } = action.payload
      const existing = state.nodes[id]
      if (!existing) return state
      const updated = { ...existing, ...changes, updatedAt: new Date().toISOString() }
      return { ...state, nodes: { ...state.nodes, [id]: updated } }
    }

    case 'DELETE_NODE': {
      const nodeId = action.payload
      const stateAfterRemove = removeFromParent(state, nodeId)
      const nodes = deleteNodeRecursive(stateAfterRemove.nodes, nodeId)
      const connections = stateAfterRemove.connections.filter(
        (c) => c.fromId !== nodeId && c.toId !== nodeId
      )
      const selectedNodeId = state.selectedNodeId === nodeId ? null : state.selectedNodeId
      return { ...stateAfterRemove, nodes, connections, selectedNodeId }
    }

    case 'MOVE_NODE': {
      const { nodeId, newParentId } = action.payload
      const node = state.nodes[nodeId]
      if (!node) return state

      // Remove from old parent
      let s = removeFromParent(state, nodeId)
      const nodes = { ...s.nodes }
      let rootIds = s.rootIds

      // Update node's parentId
      nodes[nodeId] = { ...nodes[nodeId], parentId: newParentId, updatedAt: new Date().toISOString() }

      // Add to new parent
      if (newParentId && nodes[newParentId]) {
        const parent = { ...nodes[newParentId] }
        parent.childIds = [...parent.childIds, nodeId]
        parent.updatedAt = new Date().toISOString()
        nodes[newParentId] = parent
      } else {
        rootIds = [...rootIds, nodeId]
      }

      return { ...s, nodes, rootIds }
    }

    case 'ADD_CONNECTION':
      return { ...state, connections: [...state.connections, action.payload] }

    case 'REMOVE_CONNECTION':
      return { ...state, connections: state.connections.filter((c) => c.id !== action.payload) }

    case 'BATCH_UPDATE':
      return { ...state, ...action.payload }

    default:
      return state
  }
}
