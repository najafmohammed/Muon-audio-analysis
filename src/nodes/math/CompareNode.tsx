// ============================================================================
// Compare Node - Compare two values
// ============================================================================

import { memo, useCallback } from 'react'
import type { NodeProps } from '@xyflow/react'
import { BaseNode } from '../BaseNode'
import { compareNodeDef } from '../nodeTypes'
import { useEditorStore } from '@store/editorStore'

interface CompareNodeData {
  label: string
  operation: string
}

const OPERATIONS = [
  { value: 'greater', label: '>' },
  { value: 'less', label: '<' },
  { value: 'equal', label: '==' },
  { value: 'notEqual', label: '!=' },
  { value: 'greaterEqual', label: '>=' },
  { value: 'lessEqual', label: '<=' },
]

export const CompareNode = memo(function CompareNode(props: NodeProps) {
  const data = props.data as unknown as CompareNodeData
  const updateNodeData = useEditorStore(state => state.updateNodeData)

  const handleChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    updateNodeData(props.id, { operation: e.target.value })
  }, [props.id, updateNodeData])

  return (
    <BaseNode
      {...props}
      category="math"
      inputs={compareNodeDef.inputs}
      outputs={compareNodeDef.outputs}
    >
      <select
        className="muon-input"
        value={data.operation || 'greater'}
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
