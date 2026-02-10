import { useStudioState, useStudioDispatch } from '../../store/StudioContext'
import { usePersistence } from '../../hooks/usePersistence'
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts'
import { Sidebar } from './Sidebar'
import { Workspace } from '../workspace/Workspace'
import { HomeView } from '../workspace/HomeView'
import { CommandPalette } from '../shared/CommandPalette'
import { getAllNodes } from '../../store/selectors'

export function AppShell() {
  const state = useStudioState()
  const dispatch = useStudioDispatch()
  usePersistence()

  useKeyboardShortcuts({
    onEscape: () => {
      if (state.commandPaletteOpen) {
        dispatch({ type: 'SET_COMMAND_PALETTE', payload: false })
      } else if (state.sidebarOpen) {
        dispatch({ type: 'SET_SIDEBAR', payload: false })
      }
    },
    onCommandPalette: () => dispatch({ type: 'TOGGLE_COMMAND_PALETTE' }),
  })

  const allNodes = getAllNodes(state)
  const commandItems = allNodes.map((node) => ({
    id: node.id,
    title: node.title,
    section: node.kind,
    hint: node.range,
    action: () => {
      dispatch({ type: 'SELECT_NODE', payload: node.id })
      dispatch({ type: 'SET_TAB', payload: 'overview' })
    },
  }))

  const totalNodes = Object.keys(state.nodes).length

  return (
    <div className="app">
      {/* Topbar */}
      <header className="topbar">
        <div className="topbar-left">
          <button
            className={`menu-button${state.sidebarOpen ? ' open' : ''}`}
            onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR' })}
          >
            <span className="menu-lines" />
            <span className="menu-label">Menu</span>
          </button>
        </div>
        <div className="brand">
          <button
            className="brand-link"
            onClick={() => dispatch({ type: 'SELECT_NODE', payload: null })}
          >
            <span className="brand-mark" />
          </button>
          <button
            className="brand-link"
            onClick={() => dispatch({ type: 'SELECT_NODE', payload: null })}
          >
            <span className="brand-name">History Studio</span>
          </button>
          <span className="brand-tag">v3</span>
        </div>
        <div className="topbar-actions">
          <button
            className="search"
            onClick={() => dispatch({ type: 'TOGGLE_COMMAND_PALETTE' })}
          >
            <span className="search-icon">?</span>
            <span style={{ color: 'var(--muted)', fontSize: '.85rem' }}>Search nodes...</span>
            <kbd className="kbd">Ctrl+K</kbd>
          </button>
          <button
            className="theme-toggle"
            onClick={() =>
              dispatch({ type: 'SET_THEME', payload: state.theme === 'light' ? 'dark' : 'light' })
            }
          >
            {state.theme === 'light' ? 'D' : 'L'}
          </button>
        </div>
      </header>

      <Sidebar />

      {/* Main */}
      <div className={`shell${state.sidebarOpen ? ' with-nav' : ''}`}>
        <div className="main">
          {state.selectedNodeId ? (
            <Workspace />
          ) : (
            <HomeView totalNodes={totalNodes} />
          )}
        </div>
      </div>

      <CommandPalette
        isOpen={state.commandPaletteOpen}
        onClose={() => dispatch({ type: 'SET_COMMAND_PALETTE', payload: false })}
        items={commandItems}
      />
    </div>
  )
}
