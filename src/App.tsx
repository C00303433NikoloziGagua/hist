import './App.css'
import { StudioProvider } from './store/StudioContext'
import { AppShell } from './components/layout/AppShell'
import { CreateNodeModal } from './components/modals/CreateNodeModal'

function App() {
  return (
    <StudioProvider>
      <AppShell />
      <CreateNodeModal />
    </StudioProvider>
  )
}

export default App
