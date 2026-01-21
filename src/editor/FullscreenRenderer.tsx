// ============================================================================
// Fullscreen Renderer - Three.js visualization overlay
// ============================================================================

import { useEffect, useRef } from 'react'
import { useEditorStore } from '@store/editorStore'
import { useAudioStore } from '@store/audioStore'
import { useRendererStore } from '@store/rendererStore'
import './FullscreenRenderer.css'

import { VISUALIZERS } from './visualizationAlgorithms'

export function FullscreenRenderer() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  
  const toggleFullscreen = useEditorStore(state => state.toggleFullscreen)
  const beatInfo = useAudioStore(state => state.beatInfo) // Needed for UI
  
  const gridConfig = useRendererStore(state => state.gridConfig)
  const activeVisualization = useRendererStore(state => state.activeVisualization)

  // Render loop
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: false }) // Optimization
    if (!ctx) return

    let animationFrameId: number

    const render = () => {
      animationFrameId = requestAnimationFrame(render)

      // Match canvas size to window
      if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) {
        canvas.width = window.innerWidth
        canvas.height = window.innerHeight
      }

      const { width, height } = canvas
      
      // Get latest state directly
      const audioStore = useAudioStore.getState()
      
      const visualizer = VISUALIZERS[activeVisualization] || VISUALIZERS['grid']
      
      visualizer.render({
        ctx,
        width,
        height,
        features: audioStore.features,
        frequencyBands: audioStore.frequencyBands,
        beatInfo: audioStore.beatInfo,
        config: gridConfig,
        intensity: 1 // Fullscreen always max intensity? Or maybe add a store setting later
      })
    }

    render()
    return () => cancelAnimationFrame(animationFrameId)
  }, [gridConfig, activeVisualization])



  // Handle escape key to exit
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        toggleFullscreen()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [toggleFullscreen])

  return (
    <div className="fullscreen-renderer">
      <canvas ref={canvasRef} className="fullscreen-canvas" />
      
      <div className="fullscreen-controls">
        <button 
          className="fullscreen-exit-btn"
          onClick={toggleFullscreen}
        >
          ✕ Exit (ESC)
        </button>
        
        <div className="fullscreen-info">
          <span>{beatInfo?.bpm || 0} BPM</span>
        </div>
      </div>
    </div>
  )
}
