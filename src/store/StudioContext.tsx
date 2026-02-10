import { createContext, useContext, useReducer, type ReactNode, type Dispatch } from 'react'
import type { StudioState } from '../data/types'
import type { StudioAction } from './actions'
import { studioReducer } from './reducer'

const initialState: StudioState = {
  nodes: {},
  rootIds: [],
  connections: [],
  selectedNodeId: null,
  activeTab: 'overview',
  sidebarOpen: false,
  kindFilter: null,
  searchQuery: '',
  theme: 'light',
  commandPaletteOpen: false,
}

const StudioStateContext = createContext<StudioState>(initialState)
const StudioDispatchContext = createContext<Dispatch<StudioAction>>(() => {})

export function StudioProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(studioReducer, initialState)
  return (
    <StudioStateContext.Provider value={state}>
      <StudioDispatchContext.Provider value={dispatch}>
        {children}
      </StudioDispatchContext.Provider>
    </StudioStateContext.Provider>
  )
}

export function useStudioState() {
  return useContext(StudioStateContext)
}

export function useStudioDispatch() {
  return useContext(StudioDispatchContext)
}
