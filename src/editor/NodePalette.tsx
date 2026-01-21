// ============================================================================
// Node Palette - Sidebar with draggable node types
// ============================================================================

import { memo, useCallback, useState } from 'react'
import type { NodeCategory } from '@core/types'
import { nodeDefinitions } from '@nodes/nodeTypes'
import { THEME } from '@core/constants'
import './NodePalette.css'

const categoryInfo: Record<NodeCategory, { label: string; color: string }> = {
  input: { label: 'Input', color: THEME.nodeInput },
  analysis: { label: 'Analysis', color: THEME.nodeAnalysis },
  feature: { label: 'Feature', color: THEME.nodeFeature },
  math: { label: 'Math', color: THEME.nodeMath },
  output: { label: 'Output', color: THEME.nodeOutput },
}

interface NodePaletteProps {
  onDragStart?: (nodeType: string) => void
}

export const NodePalette = memo(function NodePalette({ onDragStart }: NodePaletteProps) {
  const [isOpen, setIsOpen] = useState(false)

  const handleDragStart = useCallback((event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/muon-node', nodeType)
    event.dataTransfer.effectAllowed = 'move'
    onDragStart?.(nodeType)
  }, [onDragStart])

  // Group nodes by category
  const nodesByCategory = Object.values(nodeDefinitions).reduce((acc, node) => {
    if (!acc[node.category]) {
      acc[node.category] = []
    }
    acc[node.category].push(node)
    return acc
  }, {} as Record<string, typeof nodeDefinitions[keyof typeof nodeDefinitions][]>)

  return (
    <>
      {/* Mobile Toggle Button */}
      <button 
        className={`node-palette-toggle ${isOpen ? 'open' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? '✕' : 'Nodes'}
      </button>

      <div className={`node-palette ${isOpen ? 'open' : ''}`}>
        <div className="node-palette-header">
          <span className="node-palette-title">Nodes</span>
          <button 
            className="node-palette-close-mobile"
            onClick={() => setIsOpen(false)}
          >✕</button>
        </div>

      <div className="node-palette-content">
        {(Object.keys(categoryInfo) as NodeCategory[]).map(category => {
          const nodes = nodesByCategory[category]
          if (!nodes || nodes.length === 0) return null
          const info = categoryInfo[category]

          return (
            <div key={category} className="node-palette-category">
              <div 
                className="node-palette-category-header"
                style={{ '--category-color': info.color } as React.CSSProperties}
              >
                {info.label}
              </div>
              <div className="node-palette-items">
                {nodes.map(node => (
                  <div
                    key={node.type}
                    className="node-palette-item"
                    style={{ '--category-color': info.color } as React.CSSProperties}
                    draggable
                    onDragStart={(e) => handleDragStart(e, node.type)}
                  >
                    <div className="node-palette-item-label">{node.label}</div>
                    <div className="node-palette-item-desc">{node.description}</div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
    </>
  )
})
