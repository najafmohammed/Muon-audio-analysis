// ============================================================================
// Custom Script Node - Run user Javascript safely-ish
// ============================================================================

import { memo, useCallback, useState, useEffect } from 'react'
import type { NodeProps } from '@xyflow/react'
import { BaseNode } from '../BaseNode'
import { THEME } from '@core/constants'

export const CustomScriptNode = memo(function CustomScriptNode(props: NodeProps) {
  const [code, setCode] = useState(props.data.code as string || 'return input * 2;')
  const [error, setError] = useState<string | null>(null)
  
  // We need to persist code to data for saving
  useEffect(() => {
    // This side-effect ensures props.data is updated for serialization
    props.data.code = code
  }, [code, props.data])

  const handleCodeChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setCode(e.target.value)
    setError(null)
  }, [])

  return (
    <BaseNode
      {...props}
      category="math"
      inputs={[{ id: 'input', label: 'Input (x)', type: 'number' }]}
      outputs={[{ id: 'result', label: 'Result', type: 'number' }]}
      width={220}
    >
      <div className="muon-preview" style={{ marginBottom: '8px' }}>
         <label className="muon-label" style={{ marginBottom: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Function (input as x)</span>
            <span style={{ color: THEME.neonGreen, fontSize: '9px', opacity: 0.8 }}>● Active</span>
        </label>
        <textarea
          className="muon-input"
          value={code}
          onChange={handleCodeChange}
          style={{ 
            width: '100%', 
            height: '80px', 
            fontFamily: 'monospace',
            backgroundColor: '#0a0a0f',
            border: error ? '1px solid #ff3366' : undefined
          }}
          placeholder="return x * 2;"
        />
        {error && (
            <div style={{ color: '#ff3366', fontSize: '10px', marginTop: '2px' }}>
                {error}
            </div>
        )}
      </div>
       <div style={{ fontSize: '10px', color: '#666' }}>
          Available: Math.*, x (input)
       </div>
    </BaseNode>
  )
})
