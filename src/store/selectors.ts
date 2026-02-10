import type { Node, StudioState, NodeKind } from '../data/types'

export function getNode(state: StudioState, id: string): Node | undefined {
  return state.nodes[id]
}

export function getAncestors(state: StudioState, nodeId: string): Node[] {
  const ancestors: Node[] = []
  let current = state.nodes[nodeId]
  while (current?.parentId) {
    const parent = state.nodes[current.parentId]
    if (!parent) break
    ancestors.unshift(parent)
    current = parent
  }
  return ancestors
}

export function getAncestorPath(state: StudioState, nodeId: string): string {
  const ancestors = getAncestors(state, nodeId)
  const node = state.nodes[nodeId]
  return [...ancestors, node].filter(Boolean).map((n) => n!.title).join(' > ')
}

export function getDescendants(state: StudioState, nodeId: string): Node[] {
  const result: Node[] = []
  const node = state.nodes[nodeId]
  if (!node) return result
  for (const childId of node.childIds) {
    const child = state.nodes[childId]
    if (child) {
      result.push(child)
      result.push(...getDescendants(state, childId))
    }
  }
  return result
}

export function getChildren(state: StudioState, nodeId: string): Node[] {
  const node = state.nodes[nodeId]
  if (!node) return []
  return node.childIds.map((id) => state.nodes[id]).filter(Boolean) as Node[]
}

export function getRootNodes(state: StudioState): Node[] {
  return state.rootIds.map((id) => state.nodes[id]).filter(Boolean) as Node[]
}

export function getFilteredRootIds(state: StudioState): string[] {
  const { kindFilter, searchQuery, rootIds, nodes } = state
  if (!kindFilter && !searchQuery) return rootIds

  const lowerQuery = searchQuery.toLowerCase()

  function matchesFilter(nodeId: string): boolean {
    const node = nodes[nodeId]
    if (!node) return false
    const kindMatch = !kindFilter || node.kind === kindFilter
    const textMatch = !lowerQuery || node.title.toLowerCase().includes(lowerQuery)
    if (kindMatch && textMatch) return true
    // Check children recursively
    return node.childIds.some(matchesFilter)
  }

  return rootIds.filter(matchesFilter)
}

export function nodeMatchesSearch(node: Node, query: string): boolean {
  if (!query) return true
  const lq = query.toLowerCase()
  return node.title.toLowerCase().includes(lq) || node.range.toLowerCase().includes(lq)
}

export function getAllNodes(state: StudioState): Node[] {
  return Object.values(state.nodes)
}

export function getNodeConnections(state: StudioState, nodeId: string) {
  return state.connections.filter((c) => c.fromId === nodeId || c.toId === nodeId)
}
