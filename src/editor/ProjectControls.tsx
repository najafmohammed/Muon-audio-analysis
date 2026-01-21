// ============================================================================
// Project Controls - Save, Load, Reset, and Freeze
// ============================================================================

import { useCallback, useRef, useState, useEffect } from 'react'
import { useEditorStore } from '@store/editorStore'
import { useRendererStore } from '@store/rendererStore'
import { graphEngine } from '@core/GraphEngine'
import { THEME } from '@core/constants'

// Simple FPS Component
const FPSCounter = () => {
  const [fps, setFps] = useState(0)
  
  useEffect(() => {
    let frameCount = 0
    let lastTime = performance.now()
    let rafId: number

    const tick = () => {
      const now = performance.now()
      frameCount++
      
      if (now - lastTime >= 1000) {
        setFps(Math.round((frameCount * 1000) / (now - lastTime)))
        frameCount = 0
        lastTime = now
      }
      
      rafId = requestAnimationFrame(tick)
    }
    
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [])

  return (
    <div style={{
      fontFamily: 'monospace',
      fontSize: '11px',
      fontWeight: 'bold',
      color: fps < 30 ? THEME.neonOrange : THEME.neonGreen,
      padding: '4px 8px',
      display: 'flex',
      alignItems: 'center',
      border: `1px solid ${THEME.border}`,
      borderRadius: '4px',
      background: '#0a0a12',
      marginRight: '8px',
      boxShadow: `0 0 5px ${fps < 30 ? 'rgba(255, 100, 0, 0.2)' : 'rgba(0, 255, 100, 0.1)'}`
    }}>
      {fps} FPS
    </div>
  )
}

export function ProjectControls() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isPaused, setIsPaused] = useState(false)
  
  const saveProject = useEditorStore(state => state.saveProject)
  const loadProject = useEditorStore(state => state.loadProject)
  const resetEditor = useEditorStore(state => state.resetEditor)
  const isDirty = useEditorStore(state => state.isDirty)
  
  const setGridConfig = useRendererStore(state => state.setGridConfig)

  // Freeze/Pause Animation
  const handleTogglePause = useCallback(() => {
    if (isPaused) {
      graphEngine.start()
      setIsPaused(false)
    } else {
      graphEngine.stop()
      setIsPaused(true)
    }
  }, [isPaused])

  // Save Project to JSON file
  const handleSave = useCallback(() => {
    const projectData = saveProject() // Nodes & Edges
    const gridConfig = useRendererStore.getState().gridConfig // Renderer Config
    
    const fullData = {
      ...projectData,
      renderer: { gridConfig },
      version: '1.0.0'
    }

    const blob = new Blob([JSON.stringify(fullData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    
    const link = document.createElement('a')
    link.href = url
    link.download = `muon-project-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }, [saveProject])

  // Load Project from JSON file
  const handleLoadClick = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string)
        if (json.nodes && json.edges) {
          if (isDirty && !confirm('You have unsaved changes. Overwrite?')) {
            return
          }
          // Load Nodes & Edges
          loadProject({ nodes: json.nodes, edges: json.edges })
          
          // Load Global Configs
          if (json.renderer?.gridConfig) {
            setGridConfig(json.renderer.gridConfig)
          }
          
        } else {
          alert('Invalid project file')
        }
      } catch (err) {
        console.error('Failed to parse project file', err)
        alert('Failed to load project file')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }, [loadProject, isDirty, setGridConfig])

  // New Project
  const handleNew = useCallback(() => {
    if (isDirty && !confirm('You have unsaved changes. Clear project?')) {
      return
    }
    resetEditor()
  }, [resetEditor, isDirty])

  return (
    <div className="project-controls">
      <input 
        type="file" 
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".json"
        style={{ display: 'none' }}
      />
      
      <FPSCounter />

      {/* Freeze/Pause Animation */}
      <button 
        className={`muon-button ${isPaused ? 'muon-button-primary' : ''}`}
        onClick={handleTogglePause}
        title={isPaused ? 'Resume Animation' : 'Freeze Animation'}
      >
        {isPaused ? '▶' : '⏸'}
      </button>

      <button className="muon-button" onClick={handleNew}>
        New
      </button>

      <button className="muon-button" onClick={handleLoadClick}>
        Import JSON
      </button>

      <button className="muon-button muon-button-primary" onClick={handleSave}>
        Export JSON
        {isDirty && <span style={{ marginLeft: '4px', color: THEME.neonOrange }}>●</span>}
      </button>

      <button 
        className="muon-button" 
        onClick={() => useEditorStore.getState().setShowWelcomeModal(true)}
        title="Help"
        style={{ marginLeft: '8px' }}
      >
        ?
      </button>
    </div>
  )
}

