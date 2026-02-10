import type { Node, NodeKind, Connection, ConnectionRelation, WorkspaceTab, StudioState } from '../data/types'

export type StudioAction =
  | { type: 'LOAD_STATE'; payload: { nodes: Record<string, Node>; rootIds: string[]; connections: Connection[] } }
  | { type: 'SELECT_NODE'; payload: string | null }
  | { type: 'SET_TAB'; payload: WorkspaceTab }
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'SET_SIDEBAR'; payload: boolean }
  | { type: 'SET_KIND_FILTER'; payload: NodeKind | null }
  | { type: 'SET_SEARCH'; payload: string }
  | { type: 'SET_THEME'; payload: 'light' | 'dark' }
  | { type: 'TOGGLE_COMMAND_PALETTE' }
  | { type: 'SET_COMMAND_PALETTE'; payload: boolean }
  | { type: 'CREATE_NODE'; payload: { id: string; parentId: string | null; kind: NodeKind; title: string; range?: string; summary?: string } }
  | { type: 'UPDATE_NODE'; payload: { id: string; changes: Partial<Node> } }
  | { type: 'DELETE_NODE'; payload: string }
  | { type: 'MOVE_NODE'; payload: { nodeId: string; newParentId: string | null } }
  | { type: 'ADD_CONNECTION'; payload: Connection }
  | { type: 'REMOVE_CONNECTION'; payload: string }
  | { type: 'BATCH_UPDATE'; payload: Partial<StudioState> }
