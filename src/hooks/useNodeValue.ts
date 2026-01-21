// ============================================================================
// useNodeValue Hook - Consume values from the graph execution engine
// ============================================================================

import { useNodeValueStore } from '@store/nodeValueStore'
import { useShallow } from 'zustand/react/shallow'

/**
 * Hook to get a value for a specific node handle
 * @param nodeId The ID of the node
 * @param handleId The input handle ID to listen for
 * @param defaultValue Fallback value if no connection exists
 */
export function useNodeValue<T = any>(
  nodeId: string, 
  handleId: string, 
  defaultValue?: T
): T | undefined {
  
  return useNodeValueStore(useShallow(state => {
    
    const key = `${nodeId}.${handleId}`
    return (state.values[key] as T) ?? defaultValue
  }))
}
