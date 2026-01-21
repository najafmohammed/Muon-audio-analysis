// ============================================================================
// Math Op Node - Basic arithmetic operations
// ============================================================================

import { memo, useCallback } from 'react'
import type { NodeProps } from '@xyflow/react'
import { BaseNode } from '../BaseNode'
import { mathOpNodeDef } from '../nodeTypes'
import { useEditorStore } from '@store/editorStore'

interface MathOpNodeData {
  label: string
  operation: string
}

const OPERATIONS = [
  { value: 'add', label: '+' },
  { value: 'sub', label: '-' },
  { value: 'mul', label: '×' },
  { value: 'div', label: '÷' },
  { value: 'mod', label: '%' },
  { value: 'pow', label: '^' },
  { value: 'min', label: 'Min' },
  { value: 'max', label: 'Max' },
  { value: 'abs', label: 'Abs' },
]

export const MathOpNode = memo(function MathOpNode(props: NodeProps) {
  const data = props.data as unknown as MathOpNodeData & { inputCount?: number }
  const updateNodeData = useEditorStore(state => state.updateNodeData)
  
  // Initialize inputCount if missing
  const inputCount = Math.max(2, data.inputCount ?? 2)

  const handleChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    updateNodeData(props.id, { operation: e.target.value })
  }, [props.id, updateNodeData])

  const adjustInputs = useCallback((delta: number) => {
    const newCount = Math.max(2, inputCount + delta)
    updateNodeData(props.id, { inputCount: newCount })
  }, [inputCount, props.id, updateNodeData])

  // Dynamic Inputs Generation
  const dynamicInputs = []
  for (let i = 0; i < inputCount; i++) {
    // Preserve 'a' and 'b' for first two inputs for backward compatibility logic-wise, but update labels
    let id = ''
    let label = ''
    if (i === 0) { id = 'a'; label = '1' }
    else if (i === 1) { id = 'b'; label = '2' }
    else { id = `in-${i}`; label = `${i + 1}` }
    
    dynamicInputs.push({ id, label, type: 'number' })
  }

  return (
    <BaseNode
      {...props}
      category="math"
      inputs={dynamicInputs}
      outputs={mathOpNodeDef.outputs}
      width={160}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <select
          className="muon-input"
          value={data.operation || 'add'}
          onChange={handleChange}
          style={{ width: '100%', textAlign: 'center' }}
        >
          {OPERATIONS.map(op => (
            <option key={op.value} value={op.value}>{op.label}</option>
          ))}
        </select>
        
        {/* Add/Remove Controls */}
        <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
           <button 
            className="muon-button"
            onClick={() => adjustInputs(1)}
            title="Add Input"
            style={{ flex: 1, padding: '2px', fontSize: '10px' }}
          >
            + Input
          </button>
          <button 
            className="muon-button"
            onClick={() => adjustInputs(-1)}
            title="Remove Input"
            style={{ flex: 1, padding: '2px', fontSize: '10px' }}
            disabled={inputCount <= 2}
          >
            - Input
          </button>
        </div>
      </div>
    </BaseNode>
  )
})
