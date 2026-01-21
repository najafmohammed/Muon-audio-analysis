// ============================================================================
// Editor - Main React Flow canvas
// ============================================================================

import { useCallback, useRef, useEffect } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type ReactFlowInstance,
  type Node,
  type Edge,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import { useEditorStore } from '@store/editorStore'
import { nodeTypes, nodeDefinitions, generateNodeId } from '@nodes/index'
import type { BaseNodeData } from '@core/types'
import { NodePalette } from './NodePalette'
import { FullscreenRenderer } from './FullscreenRenderer'
import { ProjectControls } from './ProjectControls'
import { ContextMenu, useContextMenu } from './ContextMenu'
import { WelcomeModal } from './WelcomeModal'
import { THEME } from '@core/constants'
import { graphEngine } from '@core/GraphEngine'
import { audioEngine } from '@audio/AudioEngine'
import './Editor.css'

export function Editor() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null)
  const reactFlowInstance = useRef<ReactFlowInstance<Node<BaseNodeData>, Edge> | null>(null)

  const { 
    nodes, 
    edges, 
    onNodesChange, 
    onEdgesChange, 
    onConnect,
    addNode,
    isFullscreen,
    isDirty,
    loadProject,
  } = useEditorStore()

  // Context menu
  const { menu, showMenu, hideMenu } = useContextMenu()

  const onNodeContextMenu = useCallback((event: React.MouseEvent, node: Node<BaseNodeData>) => {
    showMenu(event, 'node', node.id)
  }, [showMenu])

  const onEdgeContextMenu = useCallback((event: React.MouseEvent, edge: any) => {
    showMenu(event, 'edge', edge.id)
  }, [showMenu])

  // Start/Stop Engine on Mount
  useEffect(() => {
    graphEngine.start()
    return () => graphEngine.stop()
  }, [])

  // Load default preset and audio on first load
  useEffect(() => {
    const initDefaultProject = async () => {
      // Only load if empty
      if (useEditorStore.getState().nodes.length > 0) return

      try {
        // Load Preset
        const presetResponse = await fetch('/preset.json')
        if (presetResponse.ok) {
          const presetData = await presetResponse.json()
          loadProject(presetData)
        }

        // Load Audio
        const audioResponse = await fetch('/audio.mp3')
        if (audioResponse.ok) {
          const blob = await audioResponse.blob()
          const file = new File([blob], 'audio.mp3', { type: 'audio/mp3' })
          await audioEngine.loadFile(file)
        }
      } catch (error) {
        console.error('Failed to load default assets:', error)
      }
    }

    initDefaultProject()
  }, [loadProject])

  // Update Execution Order when graph changes
  useEffect(() => {
    graphEngine.updateExecutionOrder(nodes, edges)
  }, [nodes, edges])

  // Warn on close if unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [isDirty])

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input or textarea
      const target = e.target as HTMLElement
      if (
        target.tagName === 'INPUT' || 
        target.tagName === 'TEXTAREA' || 
        target.isContentEditable
      ) {
        return
      }

      if (e.code === 'Space') {
        e.preventDefault()
        if (audioEngine.getIsPlaying()) {
          audioEngine.pause()
        } else {
          audioEngine.play()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const onInit = useCallback((instance: ReactFlowInstance<Node<BaseNodeData>, Edge>) => {
    reactFlowInstance.current = instance
  }, [])

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault()

    const nodeType = event.dataTransfer.getData('application/muon-node')
    if (!nodeType || !reactFlowInstance.current || !reactFlowWrapper.current) return

    const nodeDef = nodeDefinitions[nodeType]
    if (!nodeDef) return

    const bounds = reactFlowWrapper.current.getBoundingClientRect()
    const position = reactFlowInstance.current.screenToFlowPosition({
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top,
    })

    const newNode: Node<BaseNodeData> = {
      id: generateNodeId(nodeType),
      type: nodeType,
      position,
      data: { ...nodeDef.defaultData } as BaseNodeData,
    }

    addNode(newNode)
  }, [addNode])

  // Custom edge style
  const defaultEdgeOptions = {
    style: { 
      strokeWidth: 2, 
      stroke: THEME.neonCyan,
    },
    animated: true,
  }

  return (
    <div className="editor-container">
      <NodePalette />
      
      <div className="editor-flow" ref={reactFlowWrapper}>
        <ProjectControls />
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onInit={onInit}
          onDragOver={onDragOver}
          onDrop={onDrop}
          nodeTypes={nodeTypes}
          defaultEdgeOptions={defaultEdgeOptions}
          fitView
          snapToGrid
          snapGrid={[16, 16]}
          deleteKeyCode={['Delete', 'Backspace']}
          proOptions={{ hideAttribution: true }}
          onNodeContextMenu={onNodeContextMenu}
          onEdgeContextMenu={onEdgeContextMenu}
        >
          <Background 
            color={THEME.borderLight} 
            gap={16} 
            size={1}
          />
          <Controls 
            className="editor-controls"
            showZoom
            showFitView
            showInteractive
          />
          <MiniMap 
            className="editor-minimap"
            nodeColor={(node) => {
              const nodeDef = nodeDefinitions[node.type || '']
              if (!nodeDef) return THEME.border
              const categoryColors: Record<string, string> = {
                input: THEME.nodeInput,
                analysis: THEME.nodeAnalysis,
                feature: THEME.nodeFeature,
                math: THEME.nodeMath,
                output: THEME.nodeOutput,
              }
              return categoryColors[nodeDef.category] || THEME.border
            }}
            maskColor="rgba(10, 10, 15, 0.8)"
          />
        </ReactFlow>

        {/* Empty state hint */}
        {nodes.length === 0 && (
          <div className="editor-empty-hint">
            <div className="editor-empty-icon">🎵</div>
            <div className="editor-empty-text">
              Drag nodes from the palette to get started
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen visualization overlay */}
      {isFullscreen && <FullscreenRenderer />}

      {/* Context Menu */}
      {menu && (
        <ContextMenu
          x={menu.x}
          y={menu.y}
          type={menu.type}
          targetId={menu.targetId}
          onClose={hideMenu}
        />
      )}
      
      <WelcomeModal />
    </div>
  )
}
