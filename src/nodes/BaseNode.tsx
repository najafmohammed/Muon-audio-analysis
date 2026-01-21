// ============================================================================
// Base Node Component - Shared styling and structure for all nodes
// ============================================================================

import { memo, type ReactNode } from 'react'
import { Handle, Position } from '@xyflow/react'
import type { NodeCategory } from '@core/types'
import { THEME } from '@core/constants'
import './BaseNode.css'

interface BaseNodeProps {
  id: string
  data: any
  selected?: boolean
  width?: number
  height?: number
  sourcePosition?: Position
  targetPosition?: Position
  category: NodeCategory
  inputs?: { id: string; label: string; [key: string]: any }[]
  outputs?: { id: string; label: string; [key: string]: any }[]
  children?: ReactNode
  style?: React.CSSProperties
  [key: string]: any
}

const categoryColors: Record<NodeCategory, string> = {
  input: THEME.nodeInput,
  analysis: THEME.nodeAnalysis,
  feature: THEME.nodeFeature,
  math: THEME.nodeMath,
  output: THEME.nodeOutput,
}

export const BaseNode = memo(function BaseNode({
  data,
  selected,
  category,
  inputs = [],
  outputs = [],
  children,
  style,
}: BaseNodeProps) {
  const accentColor = categoryColors[category]

  // Calculate minimum height based on handles to ensure they don't spill out
  const minHandleHeight = Math.max(
    (inputs.length * 24) + 60,
    (outputs.length * 24) + 60
  )

  return (
    <div 
      className={`muon-node ${selected ? 'selected' : ''}`}
      style={{ 
        '--accent-color': accentColor,
        minHeight: `${minHandleHeight}px`,
        ...style 
      } as React.CSSProperties}
    >
      {/* Header */}
      <div className="muon-node-header">
        <div className="muon-node-category">{category}</div>
        <div className="muon-node-title">{data.label}</div>
      </div>

      {/* Content */}
      <div className="muon-node-content">
        {children}
      </div>

      {/* Input handles */}
      {inputs.map((input, index) => (
        <Handle
          key={input.id}
          type="target"
          position={Position.Left}
          id={input.id}
          className="muon-handle muon-handle-input"
          style={{ top: `${40 + index * 24}px`, zIndex: 10 }}
        >
          <span className="muon-handle-label muon-handle-label-right">{input.label}</span>
        </Handle>
      ))}

      {/* Output handles */}
      {outputs.map((output, index) => (
        <Handle
          key={output.id}
          type="source"
          position={Position.Right}
          id={output.id}
          className="muon-handle muon-handle-output"
          style={{ top: `${40 + index * 20}px`, zIndex: 10 }}
        >
          <span className="muon-handle-label muon-handle-label-left">{output.label}</span>
        </Handle>
      ))}
    </div>
  )
})
