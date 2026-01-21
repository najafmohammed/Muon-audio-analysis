// ============================================================================
// Audio File Node - Load and control audio playback with visualization
// ============================================================================

import { memo, useCallback, useRef, useState, useEffect } from 'react'
import type { NodeProps } from '@xyflow/react'
import { useShallow } from 'zustand/react/shallow'
import { BaseNode } from '../BaseNode'
import { audioFileNodeDef } from '../nodeTypes'
import { audioEngine } from '@audio/AudioEngine'
import { featureExtractor } from '@audio/FeatureExtractor'
import { useAudioStore } from '@store/audioStore'
import { useEditorStore } from '@store/editorStore'
import { THEME } from '@core/constants'

export const AudioFileNode = memo(function AudioFileNode(props: NodeProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [showMetadata, setShowMetadata] = useState(false)
  
  const { isPlaying, currentTime, duration, setCurrentTime, analyzerNode, audioContext } = useAudioStore(
    useShallow(state => ({
      isPlaying: state.isPlaying,
      currentTime: state.currentTime,
      duration: state.duration,
      setCurrentTime: state.setCurrentTime,
      analyzerNode: state.analyzerNode,
      audioContext: state.audioContext,
    }))
  )

  const beatInfo = useAudioStore(state => state.beatInfo)

  // Update current time during playback
  useEffect(() => {
    if (!isPlaying) return

    const interval = setInterval(() => {
      const time = audioEngine.getCurrentTime()
      setCurrentTime(time)
    }, 50)

    return () => clearInterval(interval)
  }, [isPlaying, setCurrentTime])

  // Spectrum Visualization Loop
  useEffect(() => {
    if (!isPlaying) return

    let animationFrameId: number
    const ctx = canvasRef.current?.getContext('2d')

    const render = () => {
      if (!ctx || !canvasRef.current) return
      
      const { features } = useAudioStore.getState()
      const width = canvasRef.current.width
      const height = canvasRef.current.height
      
      ctx.clearRect(0, 0, width, height)
      
      if (features?.fft && features.fft.length > 0) {
        const fft = features.fft
        const barWidth = width / 32 // Draw 32 bars
        
        ctx.fillStyle = THEME.neonCyan
        
        for (let i = 0; i < 32; i++) {
          // Map low frequencies more (logarithmic-ish)
          const index = Math.floor((i / 32) * (fft.length / 2)) 
          const value = fft[index] // -100 to -30
          
          // Normalize to 0-1
          const h = Math.max(0, (value + 100) / 70)
          
          const barHeight = h * height
          
          ctx.fillRect(i * barWidth, height - barHeight, barWidth - 1, barHeight)
        }
      }
      
      animationFrameId = requestAnimationFrame(render)
    }
    
    render()
    return () => cancelAnimationFrame(animationFrameId)
  }, [isPlaying])

  // Ensure feature extractor is running if we have an analyzer
  useEffect(() => {
    if (analyzerNode && audioContext) {
      featureExtractor.start(analyzerNode, audioContext)
    }
  }, [analyzerNode, audioContext])

  const handleFileSelect = useCallback(async (file: File) => {
    if (!file.type.startsWith('audio/')) return

    await audioEngine.loadFile(file)
    
    // Save filename to node data for persistence
    const updateNodeData = useEditorStore.getState().updateNodeData
    updateNodeData(props.id, { fileName: file.name })
    
    // Start feature extraction when we have audio
    const analyzer = audioEngine.getAnalyzerNode()
    const context = audioEngine.getAudioContext()
    if (analyzer && context) {
      featureExtractor.start(analyzer, context)
    }
  }, [props.id])

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFileSelect(file)
  }, [handleFileSelect])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFileSelect(file)
  }, [handleFileSelect])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback(() => {
    setIsDragging(false)
  }, [])

  const togglePlayback = useCallback(() => {
    if (isPlaying) {
      audioEngine.pause()
    } else {
      audioEngine.play()
    }
  }, [isPlaying])

  const handleStop = useCallback(() => {
    audioEngine.stop()
    featureExtractor.reset()
  }, [])

  // Handle seeking via progress bar click
  const handleSeek = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressRef.current || duration <= 0) return
    
    const rect = progressRef.current.getBoundingClientRect()
    const clickX = e.clientX - rect.left
    const percentage = clickX / rect.width
    const seekTime = percentage * duration
    
    audioEngine.seek(seekTime)
  }, [duration])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const fileName = useAudioStore(state => state.audioFile?.name)
  const savedFileName = props.data?.fileName as string

  // Use saved filename if store is empty (persistence case)
  const displayFileName = fileName || savedFileName
  const isMissingAudio = !fileName && !!savedFileName

  return (
    <BaseNode
      {...props}
      category="input"
      outputs={audioFileNodeDef.outputs}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleInputChange}
        style={{ display: 'none' }}
      />

      {!displayFileName ? (
        <div
          className={`muon-dropzone ${isDragging ? 'dragging' : ''}`}
          onClick={() => fileInputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <div className="muon-dropzone-icon">🎵</div>
          <div className="muon-dropzone-text">
            Drop audio file or click to browse
          </div>
        </div>
      ) : (
        <div className="audio-file-controls">
          <div className="muon-label" style={{ 
            whiteSpace: 'nowrap', 
            overflow: 'hidden', 
            textOverflow: 'ellipsis', 
            maxWidth: '100%',
            marginBottom: '8px',
            color: isMissingAudio ? THEME.neonOrange : THEME.text
          }}>
            {isMissingAudio ? `⚠ ${savedFileName}` : displayFileName}
          </div>
          
          {isMissingAudio && (
             <div style={{
                fontSize: '10px',
                color: THEME.textMuted,
                marginBottom: '8px',
                textAlign: 'center',
                cursor: 'pointer',
                border: `1px dashed ${THEME.border}`,
                padding: '4px',
                borderRadius: '4px'
             }}
             onClick={() => fileInputRef.current?.click()}
             >
                Audio missing. Click to reload.
             </div>
          )}
          
          {/* Spectrum Visualization */}
          <div style={{ 
            height: '60px', 
            background: '#050510', 
            marginBottom: '8px', 
            borderRadius: '4px',
            overflow: 'hidden',
            position: 'relative',
            border: `1px solid ${THEME.border}`
          }}>
            <canvas 
              ref={canvasRef} 
              width={200} 
              height={60} 
              style={{ width: '100%', height: '100%' }}
            />
          </div>

          {/* Clickable seekbar */}
          <div 
            ref={progressRef}
            className="muon-progress muon-progress-seekable" 
            style={{ 
              marginBottom: '8px', 
              cursor: 'pointer',
              height: '8px', // Taller seekbar
              background: '#1a1a24'
            }}
            onClick={handleSeek}
            title="Click to seek"
          >
            <div 
              className="muon-progress-bar" 
              style={{ 
                width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%`,
                background: THEME.neonCyan,
                boxShadow: `0 0 8px ${THEME.neonCyan}`
              }}
            />
          </div>

          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            fontSize: '10px', 
            color: '#808090',
            marginBottom: '8px',
            fontFamily: 'monospace'
          }}>
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>

          <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
            <button 
              className="muon-button muon-button-primary" 
              onClick={togglePlayback}
              style={{ flex: 1 }}
            >
              {isPlaying ? '⏸ Pause' : '▶ Play'}
            </button>
            <button 
              className="muon-button" 
              onClick={handleStop}
            >
              ⏹
            </button>
            <button 
              className="muon-button" 
              onClick={() => fileInputRef.current?.click()}
            >
              📁
            </button>
          </div>
          
          {/* Metadata Accordion */}
          <div style={{ borderTop: `1px solid ${THEME.border}` }}>
            <button 
              onClick={() => setShowMetadata(!showMetadata)}
              style={{
                background: 'none',
                border: 'none',
                color: '#808090',
                fontSize: '10px',
                width: '100%',
                textAlign: 'left',
                padding: '4px 0',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between'
              }}
            >
              <span>Info & BPM</span>
              <span>{showMetadata ? '▲' : '▼'}</span>
            </button>
            
            {showMetadata && (
              <div style={{ padding: '4px 0', fontSize: '10px', color: '#a0a0b0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                  <span>BPM:</span>
                  <span style={{ 
                    color: beatInfo?.isBeat ? THEME.neonPink : THEME.neonGreen,
                    fontWeight: 'bold'
                  }}>
                    {Math.round(beatInfo?.bpm || 0) || '---'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                  <span>Sample Rate:</span>
                  <span>44.1 kHz</span>
                </div>
                 <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Channels:</span>
                  <span>Stereo</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </BaseNode>
  )
})
