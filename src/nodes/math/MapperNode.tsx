// ============================================================================
// Mapper Node - Remap values from one range to another
// ============================================================================

import { memo, useCallback } from 'react'
import type { NodeProps } from '@xyflow/react'
import { BaseNode } from '../BaseNode'
import { mapperNodeDef } from '../nodeTypes'
import { useEditorStore } from '@store/editorStore'

interface MapperNodeData {
  label: string
  inMin: number
  inMax: number
  outMin: number
  outMax: number
  clamp: boolean
}

export const MapperNode = memo(function MapperNode(props: NodeProps) {
  const data = props.data as unknown as MapperNodeData
  const updateNodeData = useEditorStore(state => state.updateNodeData)

  const handleChange = useCallback((field: keyof MapperNodeData, value: number | boolean) => {
    updateNodeData(props.id, { [field]: value })
  }, [props.id, updateNodeData])

  return (
    <BaseNode
      {...props}
      category="math"
      inputs={mapperNodeDef.inputs}
      outputs={mapperNodeDef.outputs}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <div style={{ flex: 1 }}>
            <label className="muon-label">In Min</label>
            <input
              type="number"
              className="muon-input"
              value={data.inMin}
              onChange={(e) => handleChange('inMin', parseFloat(e.target.value) || 0)}
              step="0.1"
            />
          </div>
          <div style={{ flex: 1 }}>
            <label className="muon-label">In Max</label>
            <input
              type="number"
              className="muon-input"
              value={data.inMax}
              onChange={(e) => handleChange('inMax', parseFloat(e.target.value) || 1)}
              step="0.1"
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <div style={{ flex: 1 }}>
            <label className="muon-label">Out Min</label>
            <input
              type="number"
              className="muon-input"
              value={data.outMin}
              onChange={(e) => handleChange('outMin', parseFloat(e.target.value) || 0)}
              step="0.1"
            />
          </div>
          <div style={{ flex: 1 }}>
            <label className="muon-label">Out Max</label>
            <input
              type="number"
              className="muon-input"
              value={data.outMax}
              onChange={(e) => handleChange('outMax', parseFloat(e.target.value) || 1)}
              step="0.1"
            />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input
            type="checkbox"
            id={`clamp-${props.id}`}
            checked={data.clamp}
            onChange={(e) => handleChange('clamp', e.target.checked)}
          />
          <label 
            htmlFor={`clamp-${props.id}`}
            style={{ fontSize: '11px', color: '#808090' }}
          >
            Clamp output
          </label>
        </div>
      </div>
    </BaseNode>
  )
})
