// ============================================================================
// Node Value Store - High frequency value storage for the execution engine
// ============================================================================

import { create } from 'zustand'

export type NodeValue = any

interface NodeValueStore {
  // Map of "nodeId.handleId" -> value
  values: Record<string, NodeValue>
  
  // Actions
  setValue: (nodeId: string, handleId: string, value: NodeValue) => void
  setValues: (newValues: Record<string, NodeValue>) => void
  resetValues: () => void
  
  // Selector (for optimization)
  getValue: (nodeId: string, handleId: string) => NodeValue
}

export const useNodeValueStore = create<NodeValueStore>((set, get) => ({
  values: {},

  setValue: (nodeId, handleId, value) => {
    const key = `${nodeId}.${handleId}`
    set(state => ({
      values: { ...state.values, [key]: value }
    }))
  },

  setValues: (newValues) => {
    set(state => ({
      values: { ...state.values, ...newValues }
    }))
  },

  resetValues: () => set({ values: {} }),

  getValue: (nodeId, handleId) => {
    const key = `${nodeId}.${handleId}`
    return get().values[key]
  }
}))
