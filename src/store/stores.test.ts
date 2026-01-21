// ============================================================================
// Store Tests
// ============================================================================

import { describe, it, expect, beforeEach } from 'vitest'
import { useEditorStore } from '@store/editorStore'
import { useAudioStore } from '@store/audioStore'
import { useRendererStore } from '@store/rendererStore'

describe('Zustand Stores', () => {
  describe('editorStore', () => {
    beforeEach(() => {
      useEditorStore.getState().resetEditor()
    })

    it('should start with empty nodes and edges', () => {
      const state = useEditorStore.getState()
      expect(state.nodes).toHaveLength(0)
      expect(state.edges).toHaveLength(0)
    })

    it('should add a node', () => {
      const store = useEditorStore.getState()
      store.addNode({
        id: 'test-1',
        type: 'audioFile',
        position: { x: 0, y: 0 },
        data: { label: 'Test' },
      })
      expect(useEditorStore.getState().nodes).toHaveLength(1)
    })

    it('should remove a node', () => {
      const store = useEditorStore.getState()
      store.addNode({
        id: 'test-1',
        type: 'audioFile',
        position: { x: 0, y: 0 },
        data: { label: 'Test' },
      })
      store.removeNode('test-1')
      expect(useEditorStore.getState().nodes).toHaveLength(0)
    })

    it('should update node data', () => {
      const store = useEditorStore.getState()
      store.addNode({
        id: 'test-1',
        type: 'audioFile',
        position: { x: 0, y: 0 },
        data: { label: 'Test' },
      })
      store.updateNodeData('test-1', { label: 'Updated' })
      expect(useEditorStore.getState().nodes[0].data.label).toBe('Updated')
    })

    it('should toggle fullscreen', () => {
      const store = useEditorStore.getState()
      expect(store.isFullscreen).toBe(false)
      store.toggleFullscreen()
      expect(useEditorStore.getState().isFullscreen).toBe(true)
    })
  })

  describe('audioStore', () => {
    beforeEach(() => {
      useAudioStore.getState().resetAudio()
    })

    it('should start with no audio loaded', () => {
      const state = useAudioStore.getState()
      expect(state.audioFile).toBeNull()
      expect(state.isPlaying).toBe(false)
    })

    it('should update playing state', () => {
      const store = useAudioStore.getState()
      store.setIsPlaying(true)
      expect(useAudioStore.getState().isPlaying).toBe(true)
    })

    it('should reset audio state', () => {
      const store = useAudioStore.getState()
      store.setIsPlaying(true)
      store.setDuration(120)
      store.resetAudio()
      
      const state = useAudioStore.getState()
      expect(state.isPlaying).toBe(false)
      expect(state.duration).toBe(0)
    })
  })

  describe('rendererStore', () => {
    it('should have default grid config', () => {
      const state = useRendererStore.getState()
      expect(state.gridConfig.size).toBe(512)
      expect(state.gridConfig.mappingMode).toBe('center-outward')
    })

    it('should update grid config partially', () => {
      const store = useRendererStore.getState()
      store.setGridConfig({ size: 256 })
      
      const state = useRendererStore.getState()
      expect(state.gridConfig.size).toBe(256)
      expect(state.gridConfig.mappingMode).toBe('center-outward')
    })

    it('should have default post-processing enabled', () => {
      const state = useRendererStore.getState()
      expect(state.postProcessing.bloom.enabled).toBe(true)
    })
  })
})
