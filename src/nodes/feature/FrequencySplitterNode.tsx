// ============================================================================
// Frequency Splitter Node - Split audio into frequency bands
// ============================================================================

import { memo } from 'react'
import type { NodeProps } from '@xyflow/react'
import { BaseNode } from '../BaseNode'
import { frequencySplitterNodeDef } from '../nodeTypes'
import { useAudioStore } from '@store/audioStore'

export const FrequencySplitterNode = memo(function FrequencySplitterNode(props: NodeProps) {
  const frequencyBands = useAudioStore(state => state.frequencyBands)

  const formatValue = (value: number | undefined) => {
    if (value === undefined) return '0.00'
    return value.toFixed(2)
  }

  const getBarWidth = (value: number | undefined) => {
    if (value === undefined) return '0%'
    // Normalize to 0-100% (assuming max value around 0.5)
    return `${Math.min(value * 200, 100)}%`
  }

  const bands = [
    { key: 'sub', label: 'Sub', color: '#ff3366' },
    { key: 'bass', label: 'Bass', color: '#ff8800' },
    { key: 'lowMid', label: 'Low Mid', color: '#ffcc00' },
    { key: 'mid', label: 'Mid', color: '#00ff88' },
    { key: 'highMid', label: 'High Mid', color: '#00e5ff' },
    { key: 'presence', label: 'Presence', color: '#8b5cf6' },
    { key: 'brilliance', label: 'Brilliance', color: '#ff00ff' },
  ] as const

  return (
    <BaseNode
      {...props}
      category="feature"
      inputs={frequencySplitterNodeDef.inputs}
      outputs={frequencySplitterNodeDef.outputs}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: '160px', padding: '4px 0' }}>
        {bands.map(band => (
          <div key={band.key} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ 
              width: '60px', 
              fontSize: '10px', 
              color: '#a0a0b0',
              textTransform: 'uppercase',
              fontWeight: 500
            }}>
              {band.label}
            </div>
            <div style={{ 
              flex: 1, 
              height: '10px', 
              background: '#0a0a0f', 
              borderRadius: '2px',
              overflow: 'hidden',
              border: `1px solid ${band.color}22`
            }}>
              <div style={{
                height: '100%',
                width: getBarWidth(frequencyBands?.[band.key]),
                background: `linear-gradient(90deg, ${band.color}, ${band.color}cc)`,
                borderRadius: '1px',
                transition: 'width 0.05s ease-out',
                boxShadow: `0 0 8px ${band.color}44`
              }} />
            </div>
            <div style={{ 
              width: '25px', 
              fontSize: '10px', 
              color: band.color,
              fontFamily: 'monospace',
              textAlign: 'right'
            }}>
              {formatValue(frequencyBands?.[band.key])}
            </div>
          </div>
        ))}
      </div>
    </BaseNode>
  )
})
