import type { NodeKind, WorkspaceTab, SnippetTag } from './types'

export const storageKeyV3 = 'history-studio-nodes-v3'
export const oldPhaseStorageKey = 'history-studio-phases-v2'
export const oldEntityStorageKey = 'history-studio-entities-v1'
export const oldChatsStorageKey = 'history-studio-chats-v1'
export const themeStorageKey = 'history-studio-theme'
export const connectionsStorageKey = 'history-studio-connections-v3'

export const snippetTags: SnippetTag[] = ['evidence', 'claim', 'question']

export const workspaceTabs: { id: WorkspaceTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'children', label: 'Children' },
  { id: 'sources', label: 'Sources' },
  { id: 'notes', label: 'Notes' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'narrative', label: 'Narrative' },
  { id: 'connections', label: 'Connections' },
  { id: 'chat', label: 'Chat' },
]

export const nodeKindLabels: Record<NodeKind, string> = {
  root: 'Root',
  period: 'Period',
  country: 'Country',
  empire: 'Empire',
  person: 'Person',
  place: 'Place',
  topic: 'Topic',
  event: 'Event',
}

export const nodeKindIcons: Record<NodeKind, string> = {
  root: '~',
  period: '#',
  country: '^',
  empire: '*',
  person: '@',
  place: '&',
  topic: '>',
  event: '!',
}
