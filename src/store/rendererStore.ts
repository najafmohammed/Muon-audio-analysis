// ============================================================================
// Renderer State Store
// ============================================================================

import { create } from 'zustand'
import type { GridConfig, PostProcessingConfig, ShaderConfig } from '@core/types'
import { DEFAULT_GRID_CONFIG, DEFAULT_POST_PROCESSING } from '@core/constants'

interface RendererStore {
  // Grid configuration
  gridConfig: GridConfig
  
  // Post-processing
  postProcessing: PostProcessingConfig
  
  // Custom shader
  shaderConfig: ShaderConfig | null
  useCustomShader: boolean
  
  // Renderer state
  isRendering: boolean
  fps: number

  // Active Visualization Mode
  activeVisualization: string
  setVisualization: (mode: string) => void
  
  // Actions
  setGridConfig: (config: Partial<GridConfig>) => void
  resetGridConfig: () => void
  
  setPostProcessing: (config: Partial<PostProcessingConfig>) => void
  resetPostProcessing: () => void
  
  setShaderConfig: (config: ShaderConfig | null) => void
  setUseCustomShader: (use: boolean) => void
  
  setIsRendering: (isRendering: boolean) => void
  setFps: (fps: number) => void
}

export const useRendererStore = create<RendererStore>((set, get) => ({
  gridConfig: { ...DEFAULT_GRID_CONFIG },
  postProcessing: { ...DEFAULT_POST_PROCESSING },
  shaderConfig: null,
  useCustomShader: false,
  isRendering: false,
  fps: 0,
  activeVisualization: 'grid', // Default

  setVisualization: (mode) => set({ activeVisualization: mode }),
  
  setGridConfig: (config) => set({ 
    gridConfig: { ...get().gridConfig, ...config } 
  }),
  
  resetGridConfig: () => set({ gridConfig: { ...DEFAULT_GRID_CONFIG } }),
  
  setPostProcessing: (config) => {
    const current = get().postProcessing
    set({
      postProcessing: {
        bloom: { ...current.bloom, ...config.bloom },
        chromaticAberration: { ...current.chromaticAberration, ...config.chromaticAberration },
        vignette: { ...current.vignette, ...config.vignette },
      }
    })
  },
  
  resetPostProcessing: () => set({ postProcessing: { ...DEFAULT_POST_PROCESSING } }),
  
  setShaderConfig: (config) => set({ shaderConfig: config }),
  setUseCustomShader: (use) => set({ useCustomShader: use }),
  
  setIsRendering: (isRendering) => set({ isRendering }),
  setFps: (fps) => set({ fps }),
}))
