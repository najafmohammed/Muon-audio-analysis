// ============================================================================
// Switch Node - If-Then-Else logic
// ============================================================================

import { memo } from 'react'
import type { NodeProps } from '@xyflow/react'
import { BaseNode } from '../BaseNode'
import { switchNodeDef } from '../nodeTypes'

export const SwitchNode = memo(function SwitchNode(props: NodeProps) {
  return (
    <BaseNode
      {...props}
      category="math"
      inputs={switchNodeDef.inputs}
      outputs={switchNodeDef.outputs}
    >
      <div style={{ 
        fontSize: '10px', 
        color: '#808090', 
        textAlign: 'center',
        padding: '4px'
      }}>
        If Cond {'>'} 0 → True<br />
        Else → False
      </div>
    </BaseNode>
  )
})
