// ============================================================================

import { useCallback, useState, useEffect } from 'react'
import { useEditorStore } from '@store/editorStore'
import { THEME } from '@core/constants'
import type { Node } from '@xyflow/react'
import type { BaseNodeData } from '@core/types'

interface ContextMenuProps {
  x: number
  y: number
  type: 'node' | 'edge' | 'pane'
  targetId: string
  onClose: () => void
}

export function ContextMenu({ x, y, type, targetId, onClose }: ContextMenuProps) {
  const { nodes, edges, setNodes, setEdges, addNode } = useEditorStore()

  // Close on click outside
  useEffect(() => {
    const handleClick = () => onClose()
    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [onClose])

  // Delete handler
  const handleDelete = useCallback(() => {
    if (type === 'node') {
      setNodes(nodes.filter(n => n.id !== targetId))
      setEdges(edges.filter(e => e.source !== targetId && e.target !== targetId))
    } else {
      setEdges(edges.filter(e => e.id !== targetId))
    }
    onClose()
  }, [type, targetId, nodes, edges, setNodes, setEdges, onClose])

  // Duplicate handler (nodes only)
  const handleDuplicate = useCallback(() => {
    if (type !== 'node') return
    
    const node = nodes.find(n => n.id === targetId)
    if (!node) return

    const newNode: Node<BaseNodeData> = {
      ...node,
      id: `${node.type}_${Date.now()}`,
      position: {
        x: node.position.x + 20,
        y: node.position.y + 20,
      },
      data: { ...node.data },
      selected: true,
    }
    
    addNode(newNode)
    onClose()
  }, [type, targetId, nodes, addNode, onClose])



  // Add Node handler
  const handleAddNode = useCallback((type: string) => {
    // Basic default data for nodes
    const defaultData: any = { label: type }
    
    const newNode: Node<BaseNodeData> = {
        id: `${type}_${Date.now()}`,
        type,
        position: { x, y },
        data: defaultData
    }
    addNode(newNode)
    onClose()
  }, [x, y, addNode, onClose])

  return (
    <div
      style={{
        position: 'fixed',
        left: x,
        top: y,
        zIndex: 1000,
        background: THEME.surface,
        border: `1px solid ${THEME.border}`,
        borderRadius: '6px',
        boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
        minWidth: '120px',
        padding: '4px 0',
      }}
      onClick={e => e.stopPropagation()}
    >
      {type === 'node' && (
        <>
          <button
            className="context-menu-item"
            onClick={handleDuplicate}
            style={menuItemStyle}
            onMouseEnter={e => e.currentTarget.style.background = THEME.surfaceLight}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            📑 Duplicate
          </button>
        </>
      )}

      {type === 'pane' && (
        <>
          <div style={{ padding: '4px 8px', fontSize: '10px', color: '#666', borderTop: `1px solid ${THEME.border}`, marginTop: '4px' }}>ADD NODE</div>
          {['audioFile', 'gridRenderer', 'mathOp', 'compare', 'logicGate', 'constant', 'switch', 'audioCondition'].map(nodeType => (
             <button
                key={nodeType}
                className="context-menu-item"
                onClick={() => handleAddNode(nodeType)}
                style={menuItemStyle}
                onMouseEnter={e => e.currentTarget.style.background = THEME.surfaceLight}
                onMouseLeave={e => e.currentTarget.style.background = 'none'}
              >
                + {nodeType.charAt(0).toUpperCase() + nodeType.slice(1)}
              </button>
          ))}
        </>
      )}

      {(type === 'node' || type === 'edge') && (
        <button
          className="context-menu-item"
          onClick={handleDelete}
          style={{...menuItemStyle, color: THEME.neonRed}}
          onMouseEnter={e => e.currentTarget.style.background = THEME.surfaceLight}
          onMouseLeave={e => e.currentTarget.style.background = 'none'}
        >
          🗑️ Delete
        </button>
      )}
    </div>
  )
}

const menuItemStyle = {
  display: 'block',
  width: '100%',
  padding: '6px 12px',
  background: 'none',
  border: 'none',
  color: THEME.text,
  textAlign: 'left' as const,
  cursor: 'pointer',
  fontSize: '12px',
}

// Hook to manage context menu state
export function useContextMenu() {
  const [menu, setMenu] = useState<{
    x: number
    y: number
    type: 'node' | 'edge' | 'pane'
    targetId: string
  } | null>(null)

  const showMenu = useCallback((
    event: React.MouseEvent,
    type: 'node' | 'edge' | 'pane',
    targetId: string
  ) => {
    event.preventDefault()
    setMenu({ x: event.clientX, y: event.clientY, type, targetId })
  }, [])

  const hideMenu = useCallback(() => {
    setMenu(null)
  }, [])

  return { menu, showMenu, hideMenu }
}
