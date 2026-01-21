// ============================================================================
// Audio Condition Node - Extract boolean conditions from audio
// ============================================================================

import { memo, useState, useCallback } from 'react'
import type { NodeProps } from '@xyflow/react'
import { BaseNode } from '../BaseNode'
import { audioConditionNodeDef } from '../nodeTypes'
import { useAudioStore } from '@store/audioStore'
import { featureExtractor } from '@audio/FeatureExtractor'
import { useShallow } from 'zustand/react/shallow'
import { THEME } from '@core/constants'

export const AudioConditionNode = memo(function AudioConditionNode(props: NodeProps) {
  const [sensitivity, setSensitivity] = useState(1.5)

  const handleSensitivityChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value)
    setSensitivity(val)
    featureExtractor.setBeatThreshold(val)
  }, [])
  const { isPlaying, beatInfo, features } = useAudioStore(
    useShallow(state => ({
      isPlaying: state.isPlaying,
      beatInfo: state.beatInfo,
      features: state.features,
    }))
  )

  const isBeat = beatInfo?.isBeat ? 1 : 0
  const isBeatDrop = (features?.energy ?? 0) > 0.8 ? 1 : 0
  const isSilent = (features?.rms ?? 0) < 0.01 ? 1 : 0
  const bpm = beatInfo?.bpm ?? 0
  const energy = features?.energy ?? 0

  const indicators = [
    { label: 'Beat', value: isBeat, color: THEME.neonPink },
    { label: 'Drop', value: isBeatDrop, color: THEME.neonOrange },
    { label: 'Silent', value: isSilent, color: THEME.neonCyan },
    { label: 'Playing', value: isPlaying ? 1 : 0, color: THEME.neonGreen },
  ]

  return (
    <BaseNode
      {...props}
      category="feature"
      outputs={audioConditionNodeDef.outputs}
      width={180}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {indicators.map(ind => (
          <div key={ind.label} style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            fontSize: '10px'
          }}>
            <span style={{ color: '#808090' }}>{ind.label}</span>
            <div style={{
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              background: ind.value ? ind.color : '#2a2a3a',
              boxShadow: ind.value ? `0 0 8px ${ind.color}` : 'none',
              transition: 'all 0.1s ease'
            }} />
          </div>
        ))}
        
        {/* BPM Display */}
        <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            fontSize: '10px',
            marginTop: '2px'
        }}>
            <span style={{ color: '#808090' }}>CPM</span>
            <span style={{ color: THEME.neonCyan, fontFamily: 'monospace' }}>
                {bpm.toFixed(0)}
            </span>
        </div>
      </div>
      
      {/* Beat Sensitivity Control */}
      <div style={{ marginTop: '8px', borderTop: `1px solid ${THEME.border}`, paddingTop: '4px' }}>
        <label className="muon-label" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
          <span>Sensitivity</span>
          <span>{sensitivity.toFixed(1)}</span>
        </label>
        <input 
          type="range"
          min="0.0"
          max="3.0"
          step="0.1"
          value={sensitivity}
          onChange={handleSensitivityChange}
          className="muon-slider"
          style={{ width: '100%' }}
        />
      </div>

      <div style={{ 
          marginTop: '4px',
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          fontSize: '10px'
        }}>
          <span style={{ color: '#808090' }}>Energy</span>
          <span style={{ color: THEME.neonPurple, fontFamily: 'monospace' }}>
            {energy.toFixed(2)}
          </span>
        </div>

    </BaseNode>
  )
})
