// ============================================================================
// Feature Extractor - Real-time audio feature extraction using Meyda
// ============================================================================

import type { AudioFeatures, FrequencyBands } from '@core/types'
import { AUDIO_CONFIG, FREQUENCY_BANDS } from '@core/constants'
import { useAudioStore } from '@store/audioStore'

export class FeatureExtractor {
  private analyzerNode: AnalyserNode | null = null
  private audioContext: AudioContext | null = null
  private isRunning = false
  private animationFrameId: number | null = null
  
  // Buffers for FFT data
  private frequencyData: Float32Array
  private timeData: Float32Array
  
  // Smoothing for beat detection
  private energyHistory: number[] = []
  private readonly ENERGY_HISTORY_SIZE = 43  // ~1 second at 60fps
  
  // Beat detection state
  private lastBeatTime = 0
  private beatThreshold = 1.5
  private bpm = 0
  private beatTimes: number[] = []

  constructor() {
    const bufferLength = AUDIO_CONFIG.FFT_SIZE / 2
    this.frequencyData = new Float32Array(bufferLength) as any
    this.timeData = new Float32Array(AUDIO_CONFIG.FFT_SIZE) as any
  }

  /**
   * Start extracting features from the analyzer node
   */
  start(analyzerNode: AnalyserNode, audioContext: AudioContext): void {
    this.analyzerNode = analyzerNode
    this.audioContext = audioContext
    
    if (this.isRunning) return

    this.isRunning = true
    this.extractLoop()
  }

  /**
   * Stop feature extraction
   */
  stop(): void {
    this.isRunning = false
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId)
      this.animationFrameId = null
    }
  }

  /**
   * Main extraction loop
   */
  private extractLoop = (): void => {
    if (!this.isRunning || !this.analyzerNode) return

    this.animationFrameId = requestAnimationFrame(this.extractLoop)
    
    // Get raw data from analyzer
    this.analyzerNode.getFloatFrequencyData(this.frequencyData)
    this.analyzerNode.getFloatTimeDomainData(this.timeData)
    
    // Extract features
    const features = this.extractFeatures()
    const frequencyBands = this.extractFrequencyBands()
    const beatInfo = this.detectBeat(features.energy)
    const patternInfo = this.detectPatterns(features.energy)
    
    // Update store
    const store = useAudioStore.getState()
    store.setFeatures(features)
    store.setFrequencyBands(frequencyBands)
    store.setBeatInfo(beatInfo)
    store.setPatternInfo(patternInfo)
  }

  /**
   * Extract audio features
   */
  private extractFeatures(): AudioFeatures {
    // Calculate RMS (volume)
    let sumSquares = 0
    for (let i = 0; i < this.timeData.length; i++) {
      sumSquares += this.timeData[i] * this.timeData[i]
    }
    const rms = Math.sqrt(sumSquares / this.timeData.length)

    // Calculate energy (sum of squared frequency magnitudes)
    let energy = 0
    for (let i = 0; i < this.frequencyData.length; i++) {
      // Convert from dB to linear
      const linear = Math.pow(10, this.frequencyData[i] / 20)
      energy += linear * linear
    }
    energy = Math.sqrt(energy / this.frequencyData.length)

    // Calculate spectral centroid (brightness)
    let weightedSum = 0
    let sum = 0
    for (let i = 0; i < this.frequencyData.length; i++) {
      const magnitude = Math.pow(10, this.frequencyData[i] / 20)
      weightedSum += i * magnitude
      sum += magnitude
    }
    const spectralCentroid = sum > 0 ? weightedSum / sum : 0

    // Calculate spectral rolloff (frequency below which 85% of energy is contained)
    const totalEnergy = this.frequencyData.reduce((acc, val) => 
      acc + Math.pow(10, val / 10), 0)
    let cumulativeEnergy = 0
    let spectralRolloff = 0
    for (let i = 0; i < this.frequencyData.length; i++) {
      cumulativeEnergy += Math.pow(10, this.frequencyData[i] / 10)
      if (cumulativeEnergy >= totalEnergy * 0.85) {
        spectralRolloff = i / this.frequencyData.length
        break
      }
    }

    // Calculate spectral flatness (how noise-like vs tonal)
    let geometricMean = 0
    let arithmeticMean = 0
    const linearMagnitudes: number[] = []
    for (let i = 0; i < this.frequencyData.length; i++) {
      const linear = Math.pow(10, this.frequencyData[i] / 20)
      linearMagnitudes.push(linear)
      arithmeticMean += linear
    }
    arithmeticMean /= this.frequencyData.length
    
    for (const mag of linearMagnitudes) {
      geometricMean += Math.log(mag + 1e-10)
    }
    geometricMean = Math.exp(geometricMean / linearMagnitudes.length)
    
    const spectralFlatness = arithmeticMean > 0 ? geometricMean / arithmeticMean : 0

    // Calculate zero crossing rate
    let zeroCrossings = 0
    for (let i = 1; i < this.timeData.length; i++) {
      if ((this.timeData[i] >= 0 && this.timeData[i - 1] < 0) ||
          (this.timeData[i] < 0 && this.timeData[i - 1] >= 0)) {
        zeroCrossings++
      }
    }
    const zcr = zeroCrossings / this.timeData.length

    return {
      fft: new Float32Array(this.frequencyData),
      waveform: new Float32Array(this.timeData),
      rms,
      spectralCentroid,
      spectralRolloff,
      spectralFlatness,
      zcr,
      energy,
      mfcc: new Float32Array(13), // Placeholder - MFCC requires more complex calculation
    }
  }

  /**
   * Extract energy in frequency bands
   */
  private extractFrequencyBands(): FrequencyBands {
    const sampleRate = this.audioContext?.sampleRate || AUDIO_CONFIG.SAMPLE_RATE
    const binWidth = sampleRate / AUDIO_CONFIG.FFT_SIZE

    const getEnergyInRange = (minHz: number, maxHz: number): number => {
      const minBin = Math.floor(minHz / binWidth)
      const maxBin = Math.min(Math.ceil(maxHz / binWidth), this.frequencyData.length - 1)
      
      let energy = 0
      for (let i = minBin; i <= maxBin; i++) {
        const linear = Math.pow(10, this.frequencyData[i] / 20)
        energy += linear * linear
      }
      return Math.sqrt(energy / (maxBin - minBin + 1))
    }

    return {
      sub: getEnergyInRange(FREQUENCY_BANDS.sub.min, FREQUENCY_BANDS.sub.max),
      bass: getEnergyInRange(FREQUENCY_BANDS.bass.min, FREQUENCY_BANDS.bass.max),
      lowMid: getEnergyInRange(FREQUENCY_BANDS.lowMid.min, FREQUENCY_BANDS.lowMid.max),
      mid: getEnergyInRange(FREQUENCY_BANDS.mid.min, FREQUENCY_BANDS.mid.max),
      highMid: getEnergyInRange(FREQUENCY_BANDS.highMid.min, FREQUENCY_BANDS.highMid.max),
      presence: getEnergyInRange(FREQUENCY_BANDS.presence.min, FREQUENCY_BANDS.presence.max),
      brilliance: getEnergyInRange(FREQUENCY_BANDS.brilliance.min, FREQUENCY_BANDS.brilliance.max),
    }
  }

  /**
   * Detect beats based on energy
   */
  /**
   * Set beat detection sensitivity
   * @param threshold Multiplier for average energy (1.0 - 5.0)
   */
  setBeatThreshold(threshold: number): void {
    this.beatThreshold = Math.max(0.0, Math.min(3.0, threshold))
  }

  /**
   * Detect beats based on energy flux
   */
  private detectBeat(energy: number): {
    isBeat: boolean
    bpm: number
    confidence: number
    timeSinceLastBeat: number
    beatPhase: number
  } {
    // Add to energy history
    this.energyHistory.push(energy)
    if (this.energyHistory.length > this.ENERGY_HISTORY_SIZE) {
      this.energyHistory.shift()
    }

    // Dynamic Threshold Calculation
    const localAvgInfo = this.calculateLocalAverageAndVariance()
    const currentThreshold = localAvgInfo.average * this.beatThreshold

    // Detect Beat
    const now = performance.now()
    const timeSinceLastBeat = now - this.lastBeatTime
    
    // Check for local peak
    const isLocalPeak = this.energyHistory.length >= 3 && 
       this.energyHistory[this.energyHistory.length - 2] > this.energyHistory[this.energyHistory.length - 3] &&
       this.energyHistory[this.energyHistory.length - 2] > currentThreshold

    const isBeat = isLocalPeak && timeSinceLastBeat > 200 // Min 200ms

    if (isBeat) {
      this.beatTimes.push(now - 16) // Adjust for frame delay
      this.lastBeatTime = now
      
      // Keep recent beats
      while (this.beatTimes.length > 10) {
        this.beatTimes.shift()
      }
      
      // Calculate BPM
      if (this.beatTimes.length >= 4) {
        const intervals: number[] = []
        for (let i = 1; i < this.beatTimes.length; i++) {
          intervals.push(this.beatTimes[i] - this.beatTimes[i - 1])
        }
        
        // Filter outliers
        const sortedIntervals = [...intervals].sort((a, b) => a - b)
        const medianInterval = sortedIntervals[Math.floor(sortedIntervals.length / 2)]
        
        const validIntervals = intervals.filter(i => Math.abs(i - medianInterval) < medianInterval * 0.5)
        
        if (validIntervals.length > 0) {
             const avgInterval = validIntervals.reduce((a, b) => a + b, 0) / validIntervals.length
             this.bpm = 60000 / avgInterval
        }
      }
    }

    // Decay BPM if silence or no beats for a while
    if (timeSinceLastBeat > 2000) {
        this.bpm = Math.max(0, this.bpm * 0.99)
    }

    // Calculate beat phase
    const beatInterval = this.bpm > 0 ? 60000 / this.bpm : 500
    const beatPhase = (timeSinceLastBeat % beatInterval) / beatInterval

    return {
      isBeat,
      bpm: Math.round(this.bpm),
      confidence: localAvgInfo.average > 0 ? Math.min(energy / localAvgInfo.average, 1) : 0,
      timeSinceLastBeat,
      beatPhase,
    }
  }

  private calculateLocalAverageAndVariance(): { average: number, variance: number } {
      if (this.energyHistory.length === 0) return { average: 0, variance: 0 }
      const sum = this.energyHistory.reduce((a, b) => a + b, 0)
      const avg = sum / this.energyHistory.length
      const sqDiff = this.energyHistory.reduce((a, b) => a + (b - avg) ** 2, 0)
      return { average: avg, variance: sqDiff / this.energyHistory.length }
  }

  /**
   * Detect patterns like beat drops, buildups, silence
   */
  private detectPatterns(currentEnergy: number): {
    isBeatDrop: boolean
    isBuildUp: boolean
    isSilence: boolean
    intensity: number
    energyDelta: number
  } {
    const SILENCE_THRESHOLD = 0.02
    const BUILDUP_WINDOW = 40 
    const DROP_SENSITIVITY = 2.5

    // Calculate energy delta
    let energyDelta = 0
    if (this.energyHistory.length >= 2) {
      energyDelta = currentEnergy - this.energyHistory[this.energyHistory.length - 2]
    }

    const isSilence = currentEnergy < SILENCE_THRESHOLD

    // Buildup detection
    let isBuildUp = false
    if (this.energyHistory.length >= BUILDUP_WINDOW) {
      const firstHalf = this.energyHistory.slice(0, Math.floor(BUILDUP_WINDOW/2))
      const secondHalf = this.energyHistory.slice(Math.floor(BUILDUP_WINDOW/2))
      const avg1 = firstHalf.reduce((a,b)=>a+b,0) / firstHalf.length
      const avg2 = secondHalf.reduce((a,b)=>a+b,0) / secondHalf.length
      isBuildUp = avg2 > avg1 * 1.2 && !isSilence
    }

    // Beat Drop detection
    let isBeatDrop = false
    if (this.energyHistory.length >= 20) {
       const recentAvg = this.calculateLocalAverageAndVariance().average
       isBeatDrop = currentEnergy > recentAvg * DROP_SENSITIVITY && currentEnergy > 0.3
    }

    return {
      isBeatDrop,
      isBuildUp,
      isSilence,
      intensity: Math.min(currentEnergy / 0.8, 1),
      energyDelta,
    }
  }

  /**
   * Reset the extractor state
   */
  reset(): void {
    this.energyHistory = []
    this.beatTimes = []
    this.lastBeatTime = 0
    this.bpm = 0
  }
}

// Singleton instance
export const featureExtractor = new FeatureExtractor()
