import { GridConfig } from '@core/types'
import { THEME } from '@core/constants'

// Types for visualization context
export interface VisualizationContext {
  ctx: CanvasRenderingContext2D
  width: number
  height: number
  features: {
    fft: Float32Array
    energy: number
    rms: number
    zcr: number
  } | null
  frequencyBands: {
    sub: number
    bass: number
    lowMid: number
    mid: number
    highMid: number
    presence: number
    brilliance: number
  } | null
  beatInfo: {
    isBeat: boolean
    beatPhase: number
    bpm: number
    confidence: number
  } | null
  config: GridConfig // We use GridConfig for size, but can expand
  intensity: number
}

export type VisualizerFunction = (context: VisualizationContext) => void

// ============================================================================
// Grid Visualization (The N x N grid we just built)
// ============================================================================
export const renderGrid: VisualizerFunction = ({
  ctx, width, height, features, frequencyBands, beatInfo, config, intensity
}) => {
  const size = config.size || 128

  const renderSize = Math.min(size, 128) 
  
  const cellSize = Math.min(width, height) / renderSize
  const offsetX = (width - cellSize * renderSize) / 2
  const offsetY = (height - cellSize * renderSize) / 2
  
  // Clear
  ctx.fillStyle = '#000000'
  ctx.fillRect(0, 0, width, height)
  
  const fft = features?.fft
  // Determine if we have data
  if (!fft || fft.length === 0) {
      if (width > 100) { // Only show text on large enough canvas
        ctx.fillStyle = THEME.textMuted
        ctx.font = '10px monospace'
        ctx.textAlign = 'center'
        ctx.fillText('Waiting for audio...', width/2, height/2)
      }
      return
  }

  const bass = frequencyBands?.bass || 0
  const mid = frequencyBands?.mid || 0
  const treble = frequencyBands?.brilliance || 0
  const isBeat = beatInfo?.isBeat || false
  const beatPhase = beatInfo?.beatPhase || 0

  const centerX = renderSize / 2
  const centerY = renderSize / 2
  const maxDist = Math.sqrt(centerX ** 2 + centerY ** 2)

  // Pre-calculate pulse
  const pulseScale = 1 + (isBeat ? 0.2 : 0) * Math.sin(beatPhase * Math.PI * 2)
  const time = performance.now() / 1000
  
  for (let y = 0; y < renderSize; y++) {
    for (let x = 0; x < renderSize; x++) {
        const dx = x - centerX
        const dy = y - centerY
        const dist = Math.sqrt(dx ** 2 + dy ** 2)
        const normalizedDist = dist / maxDist

        // Map FFT based on distance (Radial Frequency Mapping)
        const fftIndex = Math.floor(normalizedDist * (fft.length / 2))
        const fftValue = fft[fftIndex] || -100
        const cellIntensity = Math.max(0, Math.min(1, (fftValue + 100) / 70)) * intensity
        
        // Wave animation
        const wave = Math.sin(normalizedDist * 10 - time * 3) * 0.5 + 0.5
        
        // Color
        const r = Math.min(1, bass * 2 * (1 - normalizedDist * 0.3) + (isBeat ? 0.4 : 0))
        const g = Math.min(1, mid * 1.5 * wave)
        const b = Math.min(1, treble * 2 * normalizedDist + 0.3)
        
        // Scale
        const scale = (0.2 + cellIntensity * 0.8) * pulseScale * (0.8 + wave * 0.2)
        
        if (scale > 0.05) {
            const actualSize = cellSize * scale * 0.9
            const gap = (cellSize - actualSize) / 2
            const alpha = 0.3 + cellIntensity * 0.7
            
            ctx.fillStyle = `rgba(${Math.floor(r*255)}, ${Math.floor(g*255)}, ${Math.floor(b*255)}, ${alpha})`
            
            // Shadows only for high intensity to save perf
            if ((cellIntensity > 0.6 || isBeat) && renderSize < 64) {
               ctx.shadowColor = ctx.fillStyle
               ctx.shadowBlur = 10 * cellIntensity
            } else {
               ctx.shadowBlur = 0
            }

            ctx.fillRect(
                offsetX + x * cellSize + gap,
                offsetY + y * cellSize + gap,
                actualSize, 
                actualSize
            )
        }
    }
  }
  ctx.shadowBlur = 0
}

// ============================================================================
// Radial Bar Visualization (Legacy/Classic)
// ============================================================================
export const renderRadialBars: VisualizerFunction = ({
    ctx, width, height, features, frequencyBands, beatInfo, intensity
}) => {
    const centerX = width / 2
    const centerY = height / 2
    const maxRadius = Math.min(centerX, centerY) - 4
    
    // Clear
    ctx.fillStyle = '#000000'
    ctx.fillRect(0, 0, width, height)
    
    const fft = features?.fft
    if (!fft || fft.length === 0) return

    const bass = frequencyBands?.bass || 0
    const mid = frequencyBands?.mid || 0
    const treble = frequencyBands?.brilliance || 0
    const isBeat = beatInfo?.isBeat || false

    const numBars = 64
    const innerRadius = maxRadius * 0.2
    
    // Center glow
    ctx.beginPath()
    ctx.arc(centerX, centerY, innerRadius * 0.8, 0, Math.PI * 2)
    ctx.fillStyle = `rgba(${Math.floor(bass*255)}, ${Math.floor(mid*150)}, ${Math.floor(treble*255)}, ${0.5 + bass * 0.5})`
    ctx.fill()
    
    if (isBeat) {
        ctx.beginPath()
        ctx.arc(centerX, centerY, innerRadius * 0.9, 0, Math.PI * 2)
        ctx.strokeStyle = THEME.neonPink
        ctx.lineWidth = 2
        ctx.stroke()
    }

    // Bars
    for (let i = 0; i < numBars; i++) {
        const angle = (i / numBars) * Math.PI * 2 - Math.PI / 2
        
        const fftIndex = Math.floor((i / numBars) * (fft.length / 2))
        const val = Math.max(0, Math.min(1, (fft[fftIndex] + 100) / 70)) * intensity
        
        const barLen = val * (maxRadius - innerRadius)
        
        const x1 = centerX + Math.cos(angle) * innerRadius
        const y1 = centerY + Math.sin(angle) * innerRadius
        const x2 = centerX + Math.cos(angle) * (innerRadius + barLen)
        const y2 = centerY + Math.sin(angle) * (innerRadius + barLen)
        
        const hue = (i / numBars) * 300
        ctx.strokeStyle = `hsl(${hue}, 80%, 50%)`
        ctx.lineWidth = (Math.PI * 2 * innerRadius) / numBars * 0.8
        ctx.lineCap = 'round'
        
        ctx.beginPath()
        ctx.moveTo(x1, y1)
        ctx.lineTo(x2, y2)
        ctx.stroke()
    }
}

// ============================================================================
// Waveform (Simple)
// ============================================================================
export const renderWave: VisualizerFunction = ({
    ctx, width, height, features, intensity
}) => {

     
     const fft = features?.fft
     if (!fft) return

     ctx.fillStyle = '#000000'
     ctx.fillRect(0, 0, width, height)
     
     ctx.beginPath()
     ctx.strokeStyle = THEME.neonCyan
     ctx.lineWidth = 2

     const sliceWidth = width / fft.length * 2 // half spectrum usually
     let x = 0

     for (let i = 0; i < fft.length / 2; i++) {
         const val = (fft[i] + 100) / 70 // 0-1 approx
         const y = height - (val * height * intensity * 0.8)
         
         if (i === 0) ctx.moveTo(x, y)
         else ctx.lineTo(x, y)
         
         x += sliceWidth
     }
     
     ctx.stroke()
}


export const VISUALIZERS: Record<string, { label: string, render: VisualizerFunction }> = {
    'grid': { label: 'Grid', render: renderGrid },
    'radial': { label: 'Radial Bars', render: renderRadialBars },
    'wave': { label: 'Spectrum', render: renderWave },
}
