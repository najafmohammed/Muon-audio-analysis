// ============================================================================
// Graph Execution Engine - Handles data flow and node execution
// ============================================================================

import { type Node, type Edge } from '@xyflow/react'
import { useNodeValueStore } from '@store/nodeValueStore'
import { useEditorStore } from '@store/editorStore'
import { useAudioStore } from '@store/audioStore'

// Type for node processor function
// Inputs: map of input handleId -> value
// Data: node.data
// Returns: map of output handleId -> value
type NodeProcessor = (
  inputs: Record<string, any>, 
  data: any,
  nodeId: string
) => Record<string, any>

export class GraphEngine {
  private isRunning = false
  private animationFrameId: number | null = null
  private sortedNodes: string[] = []
  private nodeProcessors: Record<string, NodeProcessor> = {}

  constructor() {
    this.registerProcessors()
  }

  // Register logic for each node type
  private registerProcessors() {
    this.nodeProcessors = {
      // Input: Audio File
      audioFile: () => {
        return { audio: true } 
      },

      // Input: Constant
      constant: (_inputs: Record<string, any>, data: any) => {
        return { value: data.value ?? 0 }
      },

      // Feature: Frequency Splitter
      frequencySplitter: () => {
        const bands = useAudioStore.getState().frequencyBands
        if (!bands) return {}
        
        return {
          sub: bands.sub,
          bass: bands.bass,
          lowMid: bands.lowMid,
          mid: bands.mid,
          highMid: bands.highMid,
          presence: bands.presence,
          brilliance: bands.brilliance,
        }
      },

      // Feature: Audio Conditions
      audioCondition: () => {
        const state = useAudioStore.getState()
        const isBeat = state.beatInfo?.isBeat ? 1 : 0
        const energy = state.features?.energy ?? 0
        const rms = state.features?.rms ?? 0
        
        return {
          isBeat,
          isBeatDrop: energy > 0.8 ? 1 : 0,
          isSilent: rms < 0.01 ? 1 : 0,
          isPlaying: state.isPlaying ? 1 : 0,
          energy,
        }
      },

      // Math: Mapper
      mapper: (inputs: Record<string, any>, data: any) => {
        const inputValue = inputs.input ?? 0
        const { inMin, inMax, outMin, outMax, clamp } = data
        const normalized = (inputValue - inMin) / (inMax - inMin || 1)
        let output = normalized * (outMax - outMin) + outMin
        if (clamp) {
          output = Math.min(Math.max(output, Math.min(outMin, outMax)), Math.max(outMin, outMax))
        }
        return { output }
      },

      // Math: Math Op (variable arguments)
      mathOp: (inputs: Record<string, any>, data: any) => {
        const op = data.operation || 'add'
        const inputCount = Math.max(2, data.inputCount ?? 2)
        
        // Collect all values
        const values: number[] = []
        for (let i = 0; i < inputCount; i++) {
            let key = ''
            if (i === 0) key = 'a'
            else if (i === 1) key = 'b'
            else key = `in-${i}`
            
            values.push(inputs[key] ?? 0)
        }

        if (values.length === 0) return { result: 0 }
        
        // Start with first value
        let result = values[0]
        
        // Apply operation with subsequent values
        for (let i = 1; i < values.length; i++) {
            const val = values[i]
            switch (op) {
              case 'add': result += val; break
              case 'sub': result -= val; break
              case 'mul': result *= val; break
              case 'div': result = val !== 0 ? result / val : 0; break
              case 'mod': result = val !== 0 ? result % val : 0; break
              case 'pow': result = Math.pow(result, val); break
              case 'min': result = Math.min(result, val); break
              case 'max': result = Math.max(result, val); break
              // abs is a unary op, usually just takes 'a', but let's just abs the result so far? 
              // Or better, just mathOp(abs(a), b...) isn't standard. 
              // Let's assume ABS only applies to first arg or we treat it as "Sum of Abs"? 
              // Standard behavior for "abs" in a multi-input node is undefined / ambiguous.
              // Let's stick to "Abs of result so far" or "Abs of first arg" behavior?
              // Existing code: case 'abs': result = Math.abs(a); break
              // So it ignores B. Let's keep it ignoring others for now.
              case 'abs': result = Math.abs(result); break // Continually abs the result? No, that's weird.
            }
        }
        
        // Special cleanups for Unary-like ops if we want to support them properly
        if (op === 'abs') {
            result = Math.abs(values[0])
        }

        return { result }
        return { result }
      },

      // Math: Math Expression (chain)
      mathExpression: (inputs: Record<string, any>, data: any) => {
        const items: any[] = data.items || []
        let currentResult = 0
        let currentOp = 'add'
        let hasStarted = false
        
        items.forEach(item => {
           if (item.type === 'input') {
              const val = inputs[item.id] ?? 0
              if (!hasStarted) {
                currentResult = val
                hasStarted = true
              } else {
                if (currentOp === 'add') currentResult += val
                else if (currentOp === 'sub') currentResult -= val
                else if (currentOp === 'mul') currentResult *= val
                else if (currentOp === 'div') currentResult = val !== 0 ? currentResult / val : 0
              }
           } else {
              currentOp = item.value
           }
        })
        return { result: currentResult }
      },

      // Math: Compare
      compare: (inputs: Record<string, any>, data: any) => {
        const a = inputs.a ?? 0
        const b = inputs.b ?? 0
        const op = data.operation || 'greater'
        
        let result = 0
        switch (op) {
          case 'greater': result = a > b ? 1 : 0; break
          case 'less': result = a < b ? 1 : 0; break
          case 'equal': result = a === b ? 1 : 0; break
          case 'notEqual': result = a !== b ? 1 : 0; break
          case 'greaterEqual': result = a >= b ? 1 : 0; break
          case 'lessEqual': result = a <= b ? 1 : 0; break
        }
        return { result }
      },

      // Math: Logic Gate
      logicGate: (inputs: Record<string, any>, data: any) => {
        const a = inputs.a ?? 0
        const b = inputs.b ?? 0
        const op = data.operation || 'and'
        
        const aBool = a > 0
        const bBool = b > 0
        
        let result = 0
        switch (op) {
          case 'and': result = (aBool && bBool) ? 1 : 0; break
          case 'or': result = (aBool || bBool) ? 1 : 0; break
          case 'not': result = !aBool ? 1 : 0; break
          case 'xor': result = (aBool !== bBool) ? 1 : 0; break
        }
        return { result }
      },

      // Math: Switch (If-Then-Else)
      switch: (inputs: Record<string, any>) => {
        const condition = inputs.condition ?? 0
        const trueVal = inputs.trueVal ?? 0
        const falseVal = inputs.falseVal ?? 0
        return { result: condition > 0 ? trueVal : falseVal }
      },
      
      // Output: Value Visualizer
      valueVisualizer: () => {
        return {}
      },
      
      // Output: Grid Renderer
      gridRenderer: () => {
        return {}
      },

      // Output: Graph Node
      graph: (inputs: Record<string, any>) => {
        return { output: inputs.value ?? 0 }
      },

      // Advanced: Custom Script
      customScript: (inputs, data) => {
        const inputVal = inputs.input ?? 0
        const code = data.code || 'return input * 2;'
        
        try {
          // Safety: This is effectively "eval", but for a local visualizer it's acceptable.
          // We wrap in a function with 'input' as argument.
          const userFunc = new Function('input', code)
          const result = userFunc(inputVal)
          return { result: Number(result) || 0 }
        } catch (err) {
            console.warn('Script Error:', err)
            return { result: 0 }
        }
      }
    }
  }

  // Sort nodes so dependencies are calculated first
  public updateExecutionOrder(nodes: Node[], edges: Edge[]) {
    // Kahn's Algorithm for Topological Sort
    const inDegree = new Map<string, number>()
    const adj = new Map<string, string[]>()

    nodes.forEach(node => {
      inDegree.set(node.id, 0)
      adj.set(node.id, [])
    })

    edges.forEach(edge => {
      const target = edge.target
      const source = edge.source
      
      // Only count if both nodes exist (react flow might have transient states)
      if (inDegree.has(target) && inDegree.has(source)) {
        inDegree.set(target, (inDegree.get(target) || 0) + 1)
        adj.get(source)?.push(target)
      }
    })

    const queue: string[] = []
    inDegree.forEach((degree, id) => {
      if (degree === 0) queue.push(id)
    })

    const result: string[] = []
    
    while (queue.length > 0) {
      const u = queue.shift()!
      result.push(u)

      const neighbors = adj.get(u) || []
      neighbors.forEach(v => {
        inDegree.set(v, (inDegree.get(v) || 0) - 1)
        if (inDegree.get(v) === 0) {
          queue.push(v)
        }
      })
    }

    // Check for cycles (result length < nodes count). 
    // If cycle, we just execute what we have. 
    // Ideally we should handle cycles (feedback loops) with a delay node, but ignoring for now.
    
    // Add any remaining nodes (cycles) to the end just to ensure they run
    if (result.length < nodes.length) {
      nodes.forEach(n => {
        if (!result.includes(n.id)) result.push(n.id)
      })
    }

    this.sortedNodes = result
  }

  public start() {
    if (this.isRunning) return
    this.isRunning = true
    this.loop()
  }

  public stop() {
    this.isRunning = false
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId)
      this.animationFrameId = null
    }
  }

  private loop = () => {
    if (!this.isRunning) return

    this.executeFrame()
    this.animationFrameId = requestAnimationFrame(this.loop)
  }

  private executeFrame() {
    const { nodes, edges } = useEditorStore.getState()
    const { setValues } = useNodeValueStore.getState()
    const currentValues: Record<string, any> = { ...useNodeValueStore.getState().values }
    
    // Execute in sorted order

    // Execute in sorted order
    this.sortedNodes.forEach(nodeId => {
      const node = nodes.find(n => n.id === nodeId)
      if (!node) return

      const processor = this.nodeProcessors[node.type || '']
      if (!processor) return

      // Gather Inputs
      // We look at the node definition inputs to know what to look for
      // Or we can just look at connected edges?
      // Better to look at definition, but for dynamic system, let's just grab connected inputs?
      // Actually, processor function expects named inputs.
      
      // We need to map edges to inputs expected by processor
      // For now, let's iterate connected edges to this node
      const inputs: Record<string, any> = {}
      
      const incomingEdges = edges.filter(e => e.target === nodeId)
      incomingEdges.forEach(edge => {
        const valueKey = `${edge.source}.${edge.sourceHandle}`
        if (edge.targetHandle) {
          const val = currentValues[valueKey]
          inputs[edge.targetHandle] = val
          
          // Debug/UI: Store input values too so components can read them (e.g. ValueVisualizer)
          currentValues[`${nodeId}.${edge.targetHandle}`] = val
        }
      })

      // Run Processor
      try {
        const outputs = processor(inputs, node.data, nodeId)
        
        // Store Outputs
        Object.entries(outputs).forEach(([key, value]) => {
          currentValues[`${nodeId}.${key}`] = value
        })
      } catch (e) {
        console.warn(`Error processing node ${nodeId}:`, e)
      }
    })

    // Batch update store
    setValues(currentValues)
  }
}

// Singleton instance
export const graphEngine = new GraphEngine()
