// ============================================================================
// Core Types for Muon Audio Analyzer
// ============================================================================

// FFT Configuration
export const FFT_SIZE = 1024 as const
export const GRID_SIZE = 512 as const

// ============================================================================
// Audio Types
// ============================================================================

export interface AudioFeatures {
  // Raw FFT data (frequency domain)
  fft: Float32Array
  // Time domain waveform
  waveform: Float32Array
  // Root Mean Square (volume/loudness)
  rms: number
  // Spectral features
  spectralCentroid: number
  spectralRolloff: number
  spectralFlatness: number
  // Zero Crossing Rate
  zcr: number
  // Energy in frequency bands
  energy: number
  // Mel-Frequency Cepstral Coefficients
  mfcc: Float32Array
}

export interface FrequencyBands {
  sub: number      // 20-60 Hz
  bass: number     // 60-250 Hz
  lowMid: number   // 250-500 Hz
  mid: number      // 500-2000 Hz
  highMid: number  // 2000-4000 Hz
  presence: number // 4000-6000 Hz
  brilliance: number // 6000-20000 Hz
}

export interface BeatInfo {
  isBeat: boolean
  bpm: number
  confidence: number
  timeSinceLastBeat: number
  beatPhase: number  // 0-1, position in beat cycle
}

export interface PatternInfo {
  isBeatDrop: boolean
  isBuildUp: boolean
  isSilence: boolean
  intensity: number  // 0-1 overall intensity
  energyDelta: number  // Rate of change of energy
}

export interface AudioState {
  isPlaying: boolean
  currentTime: number
  duration: number
  features: AudioFeatures | null
  frequencyBands: FrequencyBands | null
  beatInfo: BeatInfo | null
  patternInfo: PatternInfo | null
}

// ============================================================================
// Node System Types
// ============================================================================

export type NodeCategory = 'input' | 'analysis' | 'feature' | 'math' | 'output'

export interface PortDefinition {
  id: string
  label: string
  type: 'audio' | 'number' | 'array' | 'color' | 'any'
}

export interface NodeDefinition {
  type: string
  category: NodeCategory
  label: string
  description: string
  inputs: PortDefinition[]
  outputs: PortDefinition[]
  defaultData: Record<string, unknown>
}

export interface NodeConnection {
  id: string
  sourceNodeId: string
  sourcePortId: string
  targetNodeId: string
  targetPortId: string
}

// Base data interface for all node types
export interface BaseNodeData {
  label: string
  [key: string]: unknown
}

// ============================================================================
// Grid / Renderer Types
// ============================================================================

export interface GridCell {
  x: number
  y: number
  color: [number, number, number]  // RGB 0-1
  alpha: number
  scale: number
  rotation: number
}

export type AnimationPreset = 
  | 'none'
  | 'pulse'
  | 'wave'
  | 'ripple'
  | 'spiral'
  | 'breathe'
  | 'strobe'

export type MappingMode = 
  | 'center-outward'
  | 'left-right'
  | 'top-bottom'
  | 'radial'
  | 'custom'

export interface GridConfig {
  size: number  // Grid is size x size
  cellSize: number
  gap: number
  mappingMode: MappingMode
  animationPreset: AnimationPreset
  animationSpeed: number
  baseColor: [number, number, number]
  accentColor: [number, number, number]
}

export interface ShaderConfig {
  vertexShader: string
  fragmentShader: string
  uniforms: Record<string, {
    type: 'float' | 'vec2' | 'vec3' | 'vec4' | 'sampler2D'
    value: unknown
  }>
}

export interface PostProcessingConfig {
  bloom: {
    enabled: boolean
    intensity: number
    threshold: number
    radius: number
  }
  chromaticAberration: {
    enabled: boolean
    offset: number
  }
  vignette: {
    enabled: boolean
    darkness: number
    offset: number
  }
}

// ============================================================================
// Editor Types
// ============================================================================

export interface EditorState {
  isFullscreen: boolean
  selectedNodeIds: string[]
  zoom: number
  panX: number
  panY: number
}
