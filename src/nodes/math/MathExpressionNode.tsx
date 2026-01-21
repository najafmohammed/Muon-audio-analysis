// ============================================================================
// Math Expression Node - Dynamic arithmetic chain
// ============================================================================

import { memo, useCallback } from 'react'
import type { NodeProps } from '@xyflow/react'
import { Handle, Position } from '@xyflow/react'
import { BaseNode } from '../BaseNode'
import { mathExpressionNodeDef } from '../nodeTypes'
import { useEditorStore } from '@store/editorStore'
import { THEME } from '@core/constants'

interface MathItem {
  type: 'input' | 'operator'
  id: string // for inputs
  value?: string // for operators (+, -, *, /)
}

interface MathExpressionNodeData {
  label: string
  items: MathItem[]
}

const OPERATORS = [
  { value: 'add', symbol: '+' },
  { value: 'sub', symbol: '-' },
  { value: 'mul', symbol: '×' },
  { value: 'div', symbol: '÷' },
]

export const MathExpressionNode = memo(function MathExpressionNode(props: NodeProps) {
  const data = props.data as unknown as MathExpressionNodeData
  const updateNodeData = useEditorStore(state => state.updateNodeData)
  const items = data.items || []

  // Add a new input + operator pair
  const addInput = useCallback(() => {
    const lastItem = items[items.length - 1]
    const newItems = [...items]
    
    // If last was input, add operator first
    if (lastItem && lastItem.type === 'input') {
      newItems.push({ type: 'operator', value: 'add', id: `op-${Date.now()}` })
    }
    
    // Add Input
    newItems.push({ type: 'input', id: `in-${Date.now()}` })
    
    updateNodeData(props.id, { items: newItems })
  }, [items, props.id, updateNodeData])

  // Change operator
  const handleOpChange = useCallback((index: number, op: string) => {
    const newItems = [...items]
    newItems[index] = { ...newItems[index], value: op }
    updateNodeData(props.id, { items: newItems })
  }, [items, props.id, updateNodeData])

  // Remove last item
  const removeLast = useCallback(() => {
    if (items.length <= 1) return // Keep at least one input
    const newItems = items.slice(0, -1)
    // If we removed an input, the last is now likely an operator, remove it too
    if (newItems.length > 0 && newItems[newItems.length - 1].type === 'operator') {
      newItems.pop()
    }
    updateNodeData(props.id, { items: newItems })
  }, [items, props.id, updateNodeData])

  return (
    <BaseNode
      {...props}
      category="math"
      // We handle inputs manually because they are dynamic
      inputs={[]} 
      outputs={mathExpressionNodeDef.outputs}
      style={{ width: 300 }} // Make it wider
    >
      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px', padding: '8px 0' }}>
        
        {items.map((item, index) => {
          if (item.type === 'input') {
            return (
              <div key={item.id} style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                {/* Input Handle */}
                <div style={{ 
                  width: '30px', 
                  height: '30px', 
                  background: '#0a0a0f', 
                  border: `1px solid ${THEME.border}`,
                  borderRadius: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#808090',
                  fontSize: '10px'
                }}>
                  In
                </div>
                <Handle
                  type="target"
                  position={Position.Left}
                  id={item.id}
                  style={{ left: '-6px', background: THEME.nodeInput }}
                />
              </div>
            )
          } else {
            // Operator
            return (
              <select
                key={item.id} // operator doesn't have ID in my interface above, oops. fix below
                className="muon-input"
                style={{ width: '40px', padding: '0 4px', textAlign: 'center' }}
                value={item.value}
                onChange={(e) => handleOpChange(index, e.target.value)}
              >
                {OPERATORS.map(op => (
                  <option key={op.value} value={op.value}>{op.symbol}</option>
                ))}
              </select>
            )
          }
        })}

        {/* Controls */}
        <div style={{ display: 'flex', gap: '4px', marginLeft: 'auto' }}>
           <button 
            className="muon-button"
            onClick={addInput}
            title="Add Input"
            style={{ padding: '0 8px', fontSize: '14px' }}
          >
            +
          </button>
          <button 
            className="muon-button"
            onClick={removeLast}
            title="Remove Last"
            style={{ padding: '0 8px', fontSize: '14px' }}
            disabled={items.length <= 1}
          >
            -
          </button>
        </div>

      </div>
    </BaseNode>
  )
})
