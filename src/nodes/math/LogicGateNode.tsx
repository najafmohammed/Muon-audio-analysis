// ============================================================================
// Logic Gate Node - Boolean operations
// ============================================================================

import { memo, useCallback } from 'react'
import type { NodeProps } from '@xyflow/react'
import { BaseNode } from '../BaseNode'
import { logicGateNodeDef } from '../nodeTypes'
import { useEditorStore } from '@store/editorStore'

interface LogicGateNodeData {
  label: string
  operation: string
}

const OPERATIONS = [
  { value: 'and', label: 'AND' },
  { value: 'or', label: 'OR' },
  { value: 'not', label: 'NOT' },
  { value: 'xor', label: 'XOR' },
]

export const LogicGateNode = memo(function LogicGateNode(props: NodeProps) {
  const data = props.data as unknown as LogicGateNodeData
  const updateNodeData = useEditorStore(state => state.updateNodeData)

  const handleChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    updateNodeData(props.id, { operation: e.target.value })
  }, [props.id, updateNodeData])

  // NOT only requires A, hide B input visually
  const isNot = data.operation === 'not'
  const inputs = isNot 
    ? [{ id: 'a', label: 'A' }] 
    : logicGateNodeDef.inputs

  return (
    <BaseNode
      {...props}
      category="math"
      inputs={inputs}
      outputs={logicGateNodeDef.outputs}
    >
      <select
        className="muon-input"
        value={data.operation || 'and'}
        onChange={handleChange}
        style={{ width: '100%', textAlign: 'center' }}
      >
        {OPERATIONS.map(op => (
          <option key={op.value} value={op.value}>{op.label}</option>
        ))}
      </select>
    </BaseNode>
  )
})
