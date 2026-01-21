// ============================================================================
// Constants for Muon Audio Analyzer
// ============================================================================

import type { GridConfig, PostProcessingConfig } from './types'

// Audio Processing
export const AUDIO_CONFIG = {
  FFT_SIZE: 1024,
  SAMPLE_RATE: 44100,
  SMOOTHING_TIME_CONSTANT: 0.8,
  MIN_DECIBELS: -100,
  MAX_DECIBELS: -30,
} as const

// Frequency band ranges (Hz)
export const FREQUENCY_BANDS = {
  sub: { min: 20, max: 60 },
  bass: { min: 60, max: 250 },
  lowMid: { min: 250, max: 500 },
  mid: { min: 500, max: 2000 },
  highMid: { min: 2000, max: 4000 },
  presence: { min: 4000, max: 6000 },
  brilliance: { min: 6000, max: 20000 },
} as const

// Grid Configuration
export const DEFAULT_GRID_CONFIG: GridConfig = {
  size: 512,
  cellSize: 1,
  gap: 0.1,
  mappingMode: 'center-outward',
  animationPreset: 'pulse',
  animationSpeed: 1,
  baseColor: [0.05, 0.05, 0.15],     // Dark blue-ish
  accentColor: [0.4, 0.8, 1.0],      // Neon cyan
}

// Post-processing defaults
export const DEFAULT_POST_PROCESSING: PostProcessingConfig = {
  bloom: {
    enabled: true,
    intensity: 1.5,
    threshold: 0.2,
    radius: 0.8,
  },
  chromaticAberration: {
    enabled: true,
    offset: 0.002,
  },
  vignette: {
    enabled: true,
    darkness: 0.5,
    offset: 0.5,
  },
}

// Theme Colors (Neon Dark)
export const THEME = {
  background: '#0a0a0f',
  surface: '#12121a',
  surfaceLight: '#1a1a24',
  border: '#2a2a3a',
  borderLight: '#3a3a4a',
  text: '#e0e0e0',
  textMuted: '#808090',
  
  // Neon accents
  neonCyan: '#00e5ff',
  neonPink: '#ff00ff',
  neonPurple: '#8b5cf6',
  neonGreen: '#00ff88',
  neonOrange: '#ff8800',
  neonRed: '#ff3366',

  // Node category colors
  nodeInput: '#00e5ff',
  nodeAnalysis: '#8b5cf6',
  nodeFeature: '#ff00ff',
  nodeMath: '#00ff88',
  nodeOutput: '#ff8800',
} as const

// Animation timings
export const ANIMATION = {
  fast: 150,
  normal: 300,
  slow: 500,
} as const
