// ============================================================================
// Constant Node - Output a fixed value
// ============================================================================

import { memo, useCallback } from 'react'
import type { NodeProps } from '@xyflow/react'
import { BaseNode } from '../BaseNode'
import { constantNodeDef } from '../nodeTypes'
import { useEditorStore } from '@store/editorStore'

interface ConstantNodeData {
  label: string
  value: number
}

export const ConstantNode = memo(function ConstantNode(props: NodeProps) {
  const data = props.data as unknown as ConstantNodeData
  const updateNodeData = useEditorStore(state => state.updateNodeData)

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value) || 0
    updateNodeData(props.id, { value: val })
  }, [props.id, updateNodeData])

  return (
    <BaseNode
      {...props}
      category="input"
      outputs={constantNodeDef.outputs}
    >
      <input
        type="number"
        className="muon-input"
        value={data.value ?? 1}
        onChange={handleChange}
        step="0.1"
        style={{ width: '100%', textAlign: 'center' }}
      />
    </BaseNode>
  )
})
