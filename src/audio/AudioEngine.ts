// ============================================================================
// Audio Engine - Core audio loading and playback
// ============================================================================

import { useAudioStore } from '@store/audioStore'
import { AUDIO_CONFIG } from '@core/constants'

export class AudioEngine {
  private audioContext: AudioContext | null = null
  private sourceNode: AudioBufferSourceNode | null = null
  private analyzerNode: AnalyserNode | null = null
  private gainNode: GainNode | null = null
  private audioBuffer: AudioBuffer | null = null
  
  private startedAt = 0
  private pausedAt = 0
  private isPlaying = false

  /**
   * Initialize the Web Audio API context
   */
  async initialize(): Promise<void> {
    if (this.audioContext) return

    this.audioContext = new AudioContext({
      sampleRate: AUDIO_CONFIG.SAMPLE_RATE,
    })

    // Create analyzer node
    this.analyzerNode = this.audioContext.createAnalyser()
    this.analyzerNode.fftSize = AUDIO_CONFIG.FFT_SIZE
    this.analyzerNode.smoothingTimeConstant = AUDIO_CONFIG.SMOOTHING_TIME_CONSTANT
    this.analyzerNode.minDecibels = AUDIO_CONFIG.MIN_DECIBELS
    this.analyzerNode.maxDecibels = AUDIO_CONFIG.MAX_DECIBELS

    // Create gain node for volume control
    this.gainNode = this.audioContext.createGain()
    this.gainNode.connect(this.analyzerNode)
    this.analyzerNode.connect(this.audioContext.destination)

    // Update store
    const store = useAudioStore.getState()
    store.setAudioContext(this.audioContext)
    store.setAnalyzerNode(this.analyzerNode)
  }

  /**
   * Load an audio file
   */
  async loadFile(file: File): Promise<void> {
    if (!this.audioContext) {
      await this.initialize()
    }

    // Stop any currently playing audio
    this.stop()

    const arrayBuffer = await file.arrayBuffer()
    this.audioBuffer = await this.audioContext!.decodeAudioData(arrayBuffer)

    // Update store
    const store = useAudioStore.getState()
    store.setAudioFile(file)
    store.setAudioBuffer(this.audioBuffer)
    store.setDuration(this.audioBuffer.duration)
    store.setCurrentTime(0)
  }

  /**
   * Start or resume playback
   */
  play(): void {
    if (!this.audioContext || !this.audioBuffer || !this.gainNode) return

    // Resume context if suspended
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume()
    }

    // Create new source node (they can only be used once)
    this.sourceNode = this.audioContext.createBufferSource()
    this.sourceNode.buffer = this.audioBuffer
    this.sourceNode.connect(this.gainNode)

    // Handle playback end
    this.sourceNode.onended = () => {
      if (this.isPlaying) {
        this.stop()
      }
    }

    // Calculate offset for resume
    const offset = this.pausedAt

    this.sourceNode.start(0, offset)
    this.startedAt = this.audioContext.currentTime - offset
    this.pausedAt = 0
    this.isPlaying = true

    // Update store
    const store = useAudioStore.getState()
    store.setIsPlaying(true)
    store.setIsPaused(false)
    store.setSourceNode(this.sourceNode)
  }

  /**
   * Pause playback
   */
  pause(): void {
    if (!this.sourceNode || !this.audioContext || !this.isPlaying) return

    // Calculate pause time before stopping
    this.pausedAt = this.audioContext.currentTime - this.startedAt
    this.isPlaying = false

    // Update store immediately
    const store = useAudioStore.getState()
    store.setIsPlaying(false)
    store.setIsPaused(true)
    store.setPausedAt(this.pausedAt)

    // Stop source (detach handler first to prevent race condition with seek->play)
    try {
      if (this.sourceNode) {
        this.sourceNode.onended = null
        this.sourceNode.stop()
      }
    } catch {
      // Ignore
    }
  }

  /**
   * Stop playback and reset
   */
  stop(): void {
    if (this.sourceNode) {
      try {
        this.sourceNode.stop()
      } catch {
        // Already stopped
      }
      this.sourceNode.disconnect()
      this.sourceNode = null
    }

    this.pausedAt = 0
    this.startedAt = 0
    this.isPlaying = false

    // Update store
    const store = useAudioStore.getState()
    store.setIsPlaying(false)
    store.setIsPaused(false)
    store.setCurrentTime(0)
    store.setSourceNode(null)
  }

  /**
   * Seek to a specific time
   */
  seek(time: number): void {
    if (!this.audioBuffer) return

    const wasPlaying = this.isPlaying
    
    if (wasPlaying) {
      this.pause()
    }

    this.pausedAt = Math.max(0, Math.min(time, this.audioBuffer.duration))
    
    const store = useAudioStore.getState()
    store.setCurrentTime(this.pausedAt)
    store.setPausedAt(this.pausedAt)

    if (wasPlaying) {
      this.play()
    }
  }

  /**
   * Set volume (0-1)
   */
  setVolume(volume: number): void {
    if (this.gainNode) {
      this.gainNode.gain.value = Math.max(0, Math.min(1, volume))
    }
  }

  /**
   * Get current playback time
   */
  getCurrentTime(): number {
    if (!this.audioContext || !this.isPlaying) {
      return this.pausedAt
    }
    return this.audioContext.currentTime - this.startedAt
  }

  /**
   * Get the analyzer node for feature extraction
   */
  getAnalyzerNode(): AnalyserNode | null {
    return this.analyzerNode
  }

  /**
   * Get the audio context
   */
  getAudioContext(): AudioContext | null {
    return this.audioContext
  }

  /**
   * Check if currently playing
   */
  getIsPlaying(): boolean {
    return this.isPlaying
  }

  /**
   * Clean up resources
   */
  dispose(): void {
    this.stop()
    
    if (this.audioContext) {
      this.audioContext.close()
      this.audioContext = null
    }

    this.analyzerNode = null
    this.gainNode = null
    this.audioBuffer = null

    // Reset store
    useAudioStore.getState().resetAudio()
  }
}

// Singleton instance
export const audioEngine = new AudioEngine()
