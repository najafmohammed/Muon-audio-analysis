// ============================================================================
// Value Visualizer Node - Display incoming values directly
// ============================================================================

import { memo } from 'react'
import type { NodeProps } from '@xyflow/react'
import { BaseNode } from '../BaseNode'
import { valueVisualizerNodeDef } from '../nodeTypes'
import { THEME } from '@core/constants'
import { useNodeValue } from '@hooks/useNodeValue'

export const ValueVisualizerNode = memo(function ValueVisualizerNode(props: NodeProps) {
  // Read value from the "value" input handle
  // The GraphEngine now stores input values in the store as "nodeId.handleId"
  const value = useNodeValue(props.id, 'value')

  // Format value display
  let displayValue = '---'
  if (typeof value === 'number') {
    displayValue = value.toFixed(4)
  } else if (value !== undefined) {
    displayValue = String(value)
  }

  return (
    <BaseNode
      {...props}
      category="output"
      inputs={valueVisualizerNodeDef.inputs}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {/* Value Display */}
        <div style={{ 
          textAlign: 'center', 
          fontFamily: 'monospace',
          fontSize: '24px',
          fontWeight: 'bold',
          color: THEME.neonCyan,
          padding: '12px',
          background: '#0a0a0f',
          borderRadius: '4px',
          textShadow: `0 0 10px ${THEME.neonCyan}44`,
          minWidth: '120px'
        }}>
          {displayValue}
        </div>
      </div>
    </BaseNode>
  )
})
