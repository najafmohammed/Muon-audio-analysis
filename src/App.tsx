// ============================================================================
// Main Application Component
// ============================================================================

import { ReactFlowProvider } from '@xyflow/react'
import { Editor } from '@editor/Editor'
import './App.css'

function App() {
  return (
    <ReactFlowProvider>
      <div className="app">
        <Editor />
      </div>
    </ReactFlowProvider>
  )
}

export default App
