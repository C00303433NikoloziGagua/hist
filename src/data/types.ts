export type NodeKind = 'root' | 'period' | 'country' | 'empire' | 'person' | 'place' | 'topic' | 'event'

export type SnippetTag = 'evidence' | 'claim' | 'question'

export type SourceCard = {
  id: string
  title: string
  type: string
  date: string
  origin: string
  excerpt: string
  confidence: string
  tags: string[]
  fileName?: string
  fileType?: string
  fileSize?: number
  fileUrl?: string
}

export type NoteCard = {
  id: string
  title: string
  evidence: string
  source: string
  status: string
}

export type TimelineEvent = { date: string; title: string; detail: string }

export type NarrativeHighlight = {
  id: string
  text: string
  note: string
}

export type NarrativeSnippet = {
  id: string
  text: string
  tag: SnippetTag
}

export type NarrativeVersion = {
  id: string
  content: string
  createdAt: string
}

export type DiscussionLine = { role: 'ai' | 'you'; text: string }

export type MainPoint = {
  id: string
  title: string
  description: string
}

export type Node = {
  id: string
  parentId: string | null
  kind: NodeKind
  title: string
  range: string
  summary: string
  tags: string[]

  // Content
  draft: string
  readingText: string
  focusPoints: string[]
  prompt: string
  webOverview: string
  webSources: string[]
  themes: string[]
  questions: string[]

  // Rich content
  sources: SourceCard[]
  notes: NoteCard[]
  timeline: TimelineEvent[]
  narrativeHighlights: NarrativeHighlight[]
  narrativeSnippets: NarrativeSnippet[]
  narrativeVersions: NarrativeVersion[]
  discussion: DiscussionLine[]
  mainPoints: MainPoint[]

  // Tree
  childIds: string[]

  // Metadata
  createdAt: string
  updatedAt: string
}

export type ConnectionRelation = 'relates' | 'influences' | 'contrasts' | 'supports'

export type Connection = {
  id: string
  fromId: string
  toId: string
  relation: ConnectionRelation
  note: string
  createdAt: string
}

export type StudioState = {
  nodes: Record<string, Node>
  rootIds: string[]
  connections: Connection[]
  selectedNodeId: string | null
  activeTab: WorkspaceTab
  sidebarOpen: boolean
  kindFilter: NodeKind | null
  searchQuery: string
  theme: 'light' | 'dark'
  commandPaletteOpen: boolean
}

export type WorkspaceTab =
  | 'overview'
  | 'children'
  | 'sources'
  | 'notes'
  | 'timeline'
  | 'narrative'
  | 'connections'
  | 'chat'

export type AiAction = 'draft' | 'edit' | 'overview' | 'chat' | 'setup'

export type AiContext = {
  kind: string
  scope: 'summary' | 'subphase'
  title: string
  range: string
  ancestorPath?: string
  focus?: string
  summary?: string
  prompt?: string
  draft?: string
  readingText?: string
}

export type AiChatMessage = {
  role: 'user' | 'assistant'
  content: string
}

export type LibraryItem = {
  title: string
  type: string
  phase: string
  status: string
  added: string
}
