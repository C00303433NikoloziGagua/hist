import { useStudioState, useStudioDispatch } from '../../store/StudioContext'
import { getFilteredRootIds } from '../../store/selectors'
import { nodeKindLabels } from '../../data/constants'
import type { NodeKind } from '../../data/types'
import { TreeNode } from './TreeNode'

const kindOptions: (NodeKind | null)[] = [null, 'period', 'country', 'empire', 'person', 'place', 'topic', 'event']

export function Sidebar() {
  const state = useStudioState()
  const dispatch = useStudioDispatch()
  const filteredRoots = getFilteredRootIds(state)

  return (
    <>
      <div
        className={`drawer-scrim${state.sidebarOpen ? ' open' : ''}`}
        onClick={() => dispatch({ type: 'SET_SIDEBAR', payload: false })}
      />
      <aside className={`sidebar${state.sidebarOpen ? ' open' : ''}`}>
        <div className="sidebar-header">
          <h2 className="sidebar-title">Node Tree</h2>
          <button
            className="btn ghost icon-only"
            onClick={() => dispatch({ type: 'SET_SIDEBAR', payload: false })}
          >
            x
          </button>
        </div>
        <div className="sidebar-filters" style={{ padding: '8px 12px', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <select
            className="tree-kind-filter"
            value={state.kindFilter ?? ''}
            onChange={(e) =>
              dispatch({
                type: 'SET_KIND_FILTER',
                payload: e.target.value ? (e.target.value as NodeKind) : null,
              })
            }
          >
            {kindOptions.map((k) => (
              <option key={k ?? 'all'} value={k ?? ''}>
                {k ? nodeKindLabels[k] : 'All kinds'}
              </option>
            ))}
          </select>
          <input
            className="tree-search"
            type="text"
            placeholder="Search..."
            value={state.searchQuery}
            onChange={(e) => dispatch({ type: 'SET_SEARCH', payload: e.target.value })}
          />
        </div>
        <nav className="sidebar-nav">
          {filteredRoots.length === 0 && (
            <div style={{ padding: 12, color: 'var(--muted)', fontSize: '.85rem' }}>
              No nodes found
            </div>
          )}
          {filteredRoots.map((id) => (
            <TreeNode key={id} nodeId={id} />
          ))}
        </nav>
      </aside>
    </>
  )
}
