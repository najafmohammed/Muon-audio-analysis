// ============================================================================
// Graph Node - Real-time value visualization over time
// ============================================================================

import { memo, useEffect, useRef } from 'react'
import type { NodeProps } from '@xyflow/react'
import { BaseNode } from '../BaseNode'
import { THEME } from '@core/constants'
import { useNodeValue } from '@hooks/useNodeValue'

export const GraphNode = memo(function GraphNode(props: NodeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const historyRef = useRef<number[]>([])
  const animationRef = useRef<number | null>(null)

  // Auto-scaling state
  const minRef = useRef(0)
  const maxRef = useRef(1)
  const valueRef = useRef(0)

  // Input value to graph
  const inputValue = useNodeValue(props.id, 'value')

  useEffect(() => {
    if (typeof inputValue === 'number') {
      valueRef.current = inputValue
    }
  }, [inputValue])

  const renderGraph = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return
    
    const { width, height } = canvas
    
    // Clear
    ctx.fillStyle = '#050510'
    ctx.fillRect(0, 0, width, height)

    // Update History (Continuous Sampling)
    historyRef.current.push(valueRef.current)
    if (historyRef.current.length > 300) {
      historyRef.current.shift()
    }

    // Grid lines
    ctx.strokeStyle = '#2a2a3a'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(0, height / 2)
    ctx.lineTo(width, height / 2)
    ctx.stroke()
    
    // Draw Graph
    const data = historyRef.current
    
    if (data.length >= 2) {
        // Calculate Min/Max for auto-scaling
        let currentMin = Math.min(...data)
        let currentMax = Math.max(...data)
        
        // Add margin
        const margin = (currentMax - currentMin) * 0.1
        currentMin -= margin
        currentMax += margin
        
        // Force min range to avoid division by zero and center the line
        if (currentMax - currentMin < 0.0001) {
            const center = (currentMax + currentMin) / 2
            currentMax = center + 0.5
            currentMin = center - 0.5
        }

        // Smooth transition
        minRef.current += (currentMin - minRef.current) * 0.1
        maxRef.current += (currentMax - maxRef.current) * 0.1
        
        const min = minRef.current
        const max = maxRef.current
        const range = max - min

        ctx.strokeStyle = THEME.neonGreen
        ctx.lineWidth = 2
        ctx.beginPath()
        
        // Draw the history
        for (let i = 0; i < data.length; i++) {
            const val = data[i]
            const normalized = (val - min) / range // 0 to 1
            
            // Map to width (scrolling from left)
            const x = (i / 300) * width
            // Map to height (0 at bottom, 1 at top)
            // Canvas Y is 0 at top. So 1 should be 0, 0 should be height.
            const y = height - (normalized * height)
            
            if (i === 0) ctx.moveTo(x, y)
            else ctx.lineTo(x, y)
        }
        
        ctx.stroke()
        
        // Current Value Indicator
        const lastVal = data[data.length - 1]
        const lastY = height - ((lastVal - min) / range) * height
        
        ctx.fillStyle = THEME.neonGreen
        ctx.beginPath()
        ctx.arc(width - 5, lastY, 3, 0, Math.PI * 2)
        ctx.fill()
        
        // Text Labels
        ctx.fillStyle = '#808090'
        ctx.font = '10px monospace'
        ctx.fillText(max.toFixed(2), 4, 10)
        ctx.fillText(min.toFixed(2), 4, height - 2)
    }

    animationRef.current = requestAnimationFrame(renderGraph)
  }

  useEffect(() => {
    animationRef.current = requestAnimationFrame(renderGraph)
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
    }
  }, [])

  return (
    <BaseNode
      {...props}
      category="output"
      inputs={[
        { id: 'value', label: 'Value' },
      ]}
      outputs={[
        { id: 'output', label: 'Output' },
      ]}
      style={{ width: 220 }}
    >
        <div style={{ 
            height: '100px', 
            background: '#050510', 
            borderRadius: '4px',
            border: `1px solid ${THEME.border}`,
            overflow: 'hidden',
            position: 'relative' // Ensure relative positioning for canvas
        }}>
            <canvas 
                ref={canvasRef}
                width={200}
                height={100}
                style={{ width: '100%', height: '100%', display: 'block' }}
            />
        </div>
    </BaseNode>
  )
})
