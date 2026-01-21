import { memo, useRef, useEffect, useCallback } from 'react'
import type { NodeProps } from '@xyflow/react'
import { BaseNode } from '../BaseNode'
import { gridRendererNodeDef } from '../nodeTypes'
import { useAudioStore } from '@store/audioStore'
import { useRendererStore } from '@store/rendererStore'
import { useEditorStore } from '@store/editorStore'
import { useNodeValue } from '@hooks/useNodeValue'
import { VISUALIZERS } from '../../editor/visualizationAlgorithms'

const GRID_SIZE_OPTIONS = [32, 64, 128, 256, 512] as const

export const GridRendererNode = memo(function GridRendererNode(props: NodeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number | null>(null)

  // Audio Store
  const isPlaying = useAudioStore(state => state.isPlaying)
  const bpm = useAudioStore(state => state.beatInfo?.bpm)
  
  const toggleFullscreen = useEditorStore(state => state.toggleFullscreen)
  const isFullscreen = useEditorStore(state => state.isFullscreen)
  
  const gridConfig = useRendererStore(state => state.gridConfig)
  const setGridConfig = useRendererStore(state => state.setGridConfig)
  const activeVisualization = useRendererStore(state => state.activeVisualization)
  const setVisualization = useRendererStore(state => state.setVisualization)

  // Engine Inputs
  const inputIntensity = useNodeValue(props.id, 'intensity')
  const intensityRef = useRef(1)
  
  useEffect(() => {
    if (typeof inputIntensity === 'number') intensityRef.current = inputIntensity
  }, [inputIntensity])

  const handleGridSizeChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    const newSize = parseInt(e.target.value, 10)
    setGridConfig({ size: newSize })
  }, [setGridConfig])

  const handleVisualizerChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    setVisualization(e.target.value)
  }, [setVisualization])

  // Main render loop
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const render = () => {
      animationRef.current = requestAnimationFrame(render)

      const { width, height } = canvas
      
      const store = useAudioStore.getState()
      
      const visualizer = VISUALIZERS[activeVisualization] || VISUALIZERS['grid']
      
      visualizer.render({
        ctx,
        width,
        height,
        features: store.features,
        frequencyBands: store.frequencyBands,
        beatInfo: store.beatInfo,
        config: gridConfig,
        intensity: intensityRef.current
      })
    }

    render()

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
    }
  }, [gridConfig, activeVisualization]) 

  return (
    <BaseNode
      {...props}
      category="output"
      inputs={gridRendererNodeDef.inputs}
    >
      <div className="muon-preview" style={{ marginBottom: '8px' }}>
        <canvas 
          ref={canvasRef} 
          width={160} 
          height={160}
          style={{ borderRadius: '4px' }}
        />
      </div>

      {/* Visualization Mode */}
      <div style={{ marginBottom: '8px' }}>
        <label className="muon-label" style={{ marginBottom: '4px', display: 'block' }}>
          Visualizer
        </label>
        <select 
          className="muon-input"
          value={activeVisualization}
          onChange={handleVisualizerChange}
          style={{ width: '100%', cursor: 'pointer' }}
        >
          {Object.entries(VISUALIZERS).map(([key, viz]) => (
            <option key={key} value={key}>{viz.label}</option>
          ))}
        </select>
      </div>

      {/* Grid Size Control */}
      <div style={{ marginBottom: '8px' }}>
        <label className="muon-label" style={{ marginBottom: '4px', display: 'block' }}>
          Grid Size
        </label>
        <select 
          className="muon-input"
          value={gridConfig.size}
          onChange={handleGridSizeChange}
          style={{ width: '100%', cursor: 'pointer' }}
        >
          {GRID_SIZE_OPTIONS.map(size => (
            <option key={size} value={size}>{size} × {size}</option>
          ))}
        </select>
      </div>

      <div style={{ display: 'flex', gap: '6px' }}>
        <button 
          className={`muon-button ${isFullscreen ? 'muon-button-primary' : ''}`}
          onClick={toggleFullscreen}
          style={{ flex: 1 }}
        >
          {isFullscreen ? '⛶ Exit' : '⛶ Fullscreen'}
        </button>
      </div>

      <div style={{ 
        marginTop: '8px', 
        fontSize: '10px', 
        color: '#808090',
        display: 'flex',
        justifyContent: 'space-between'
      }}>
        <span>{isPlaying ? '▶ Playing' : '⏸ Paused'}</span>
        <span>{bpm ? Math.round(bpm) : '---'} BPM</span>
      </div>
    </BaseNode>
  )
})
