// ============================================================================
// Audio State Store
// ============================================================================

import { create } from 'zustand'
import type { AudioFeatures, FrequencyBands, BeatInfo, PatternInfo } from '@core/types'

interface AudioStore {
  // Audio file
  audioFile: File | null
  audioBuffer: AudioBuffer | null
  audioContext: AudioContext | null
  sourceNode: AudioBufferSourceNode | null
  analyzerNode: AnalyserNode | null
  
  // Playback state
  isPlaying: boolean
  isPaused: boolean
  currentTime: number
  duration: number
  startedAt: number
  pausedAt: number
  
  // Extracted features (updated in real-time)
  features: AudioFeatures | null
  frequencyBands: FrequencyBands | null
  beatInfo: BeatInfo | null
  patternInfo: PatternInfo | null
  
  // Actions
  setAudioFile: (file: File | null) => void
  setAudioBuffer: (buffer: AudioBuffer | null) => void
  setAudioContext: (context: AudioContext | null) => void
  setSourceNode: (node: AudioBufferSourceNode | null) => void
  setAnalyzerNode: (node: AnalyserNode | null) => void
  
  setIsPlaying: (isPlaying: boolean) => void
  setIsPaused: (isPaused: boolean) => void
  setCurrentTime: (time: number) => void
  setDuration: (duration: number) => void
  setStartedAt: (time: number) => void
  setPausedAt: (time: number) => void
  
  setFeatures: (features: AudioFeatures | null) => void
  setFrequencyBands: (bands: FrequencyBands | null) => void
  setBeatInfo: (info: BeatInfo | null) => void
  setPatternInfo: (info: PatternInfo | null) => void
  
  resetAudio: () => void
}

export const useAudioStore = create<AudioStore>((set) => ({
  audioFile: null,
  audioBuffer: null,
  audioContext: null,
  sourceNode: null,
  analyzerNode: null,
  
  isPlaying: false,
  isPaused: false,
  currentTime: 0,
  duration: 0,
  startedAt: 0,
  pausedAt: 0,
  
  features: null,
  frequencyBands: null,
  beatInfo: null,
  patternInfo: null,
  
  setAudioFile: (file) => set({ audioFile: file }),
  setAudioBuffer: (buffer) => set({ audioBuffer: buffer }),
  setAudioContext: (context) => set({ audioContext: context }),
  setSourceNode: (node) => set({ sourceNode: node }),
  setAnalyzerNode: (node) => set({ analyzerNode: node }),
  
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setIsPaused: (isPaused) => set({ isPaused }),
  setCurrentTime: (time) => set({ currentTime: time }),
  setDuration: (duration) => set({ duration }),
  setStartedAt: (time) => set({ startedAt: time }),
  setPausedAt: (time) => set({ pausedAt: time }),
  
  setFeatures: (features) => set({ features }),
  setFrequencyBands: (bands) => set({ frequencyBands: bands }),
  setBeatInfo: (info) => set({ beatInfo: info }),
  setPatternInfo: (info) => set({ patternInfo: info }),
  
  resetAudio: () => set({
    audioFile: null,
    audioBuffer: null,
    audioContext: null,
    sourceNode: null,
    analyzerNode: null,
    isPlaying: false,
    isPaused: false,
    currentTime: 0,
    duration: 0,
    startedAt: 0,
    pausedAt: 0,
    features: null,
    frequencyBands: null,
    beatInfo: null,
    patternInfo: null,
  }),
}))
