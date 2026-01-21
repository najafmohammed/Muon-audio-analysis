// ============================================================================
// Node Type Registry - Defines all available node types
// ============================================================================

import type { NodeDefinition } from '@core/types'

// Input Nodes
export const audioFileNodeDef: NodeDefinition = {
  type: 'audioFile',
  category: 'input',
  label: 'Audio File',
  description: 'Load and play an audio file',
  inputs: [],
  outputs: [],
  defaultData: {
    label: 'Audio File',
    fileName: '',
    isPlaying: false,
    currentTime: 0,
    duration: 0,
  },
}

export const audioAnalyzerNodeDef: NodeDefinition = {
  type: 'audioAnalyzer',
  category: 'analysis',
  label: 'Audio Analyzer',
  description: 'Extract audio features in real-time',
  inputs: [
    { id: 'audio', label: 'Audio', type: 'audio' },
  ],
  outputs: [
    { id: 'fft', label: 'FFT', type: 'array' },
    { id: 'rms', label: 'RMS', type: 'number' },
    { id: 'energy', label: 'Energy', type: 'number' },
    { id: 'spectralCentroid', label: 'Centroid', type: 'number' },
  ],
  defaultData: {
    label: 'Audio Analyzer',
  },
}

// Feature Nodes
export const frequencySplitterNodeDef: NodeDefinition = {
  type: 'frequencySplitter',
  category: 'feature',
  label: 'Frequency Splitter',
  description: 'Split audio into frequency bands',
  inputs: [],
  outputs: [
    { id: 'sub', label: 'Sub', type: 'number' },
    { id: 'bass', label: 'Bass', type: 'number' },
    { id: 'lowMid', label: 'Low Mid', type: 'number' },
    { id: 'mid', label: 'Mid', type: 'number' },
    { id: 'highMid', label: 'High Mid', type: 'number' },
  ],
  defaultData: {
    label: 'Frequency Splitter',
  },
}

export const beatDetectorNodeDef: NodeDefinition = {
  type: 'beatDetector',
  category: 'feature',
  label: 'Beat Detector',
  description: 'Detect beats and BPM',
  inputs: [
    { id: 'audio', label: 'Audio', type: 'audio' },
  ],
  outputs: [
    { id: 'isBeat', label: 'Is Beat', type: 'number' },
    { id: 'bpm', label: 'BPM', type: 'number' },
    { id: 'beatPhase', label: 'Phase', type: 'number' },
    { id: 'confidence', label: 'Confidence', type: 'number' },
  ],
  defaultData: {
    label: 'Beat Detector',
    threshold: 1.5,
  },
}

// Math Nodes
export const mapperNodeDef: NodeDefinition = {
  type: 'mapper',
  category: 'math',
  label: 'Mapper',
  description: 'Remap values from one range to another',
  inputs: [
    { id: 'input', label: 'Input', type: 'number' },
  ],
  outputs: [
    { id: 'output', label: 'Output', type: 'number' },
  ],
  defaultData: {
    label: 'Mapper',
    inMin: 0,
    inMax: 1,
    outMin: 0,
    outMax: 1,
    clamp: true,
  },
}

export const smootherNodeDef: NodeDefinition = {
  type: 'smoother',
  category: 'math',
  label: 'Smoother',
  description: 'Smooth value changes over time',
  inputs: [
    { id: 'input', label: 'Input', type: 'number' },
  ],
  outputs: [
    { id: 'output', label: 'Output', type: 'number' },
  ],
  defaultData: {
    label: 'Smoother',
    smoothing: 0.9,
  },
}

export const mathOpNodeDef: NodeDefinition = {
  type: 'mathOp',
  category: 'math',
  label: 'Math',
  description: 'Perform math operations',
  inputs: [
    { id: 'a', label: 'A', type: 'number' },
    { id: 'b', label: 'B', type: 'number' },
  ],
  outputs: [
    { id: 'result', label: 'Result', type: 'number' },
  ],
  defaultData: {
    label: 'Math',
    operation: 'add',
  },
}

export const mathExpressionNodeDef: NodeDefinition = {
  type: 'mathExpression',
  category: 'math',
  label: 'Math Expression',
  description: 'Chain multiple math operations',
  inputs: [], // Dynamic inputs handled by the component
  outputs: [
    { id: 'result', label: 'Result', type: 'number' },
  ],
  defaultData: {
    label: 'Math Expression',
    items: [{ type: 'input', id: 'in-0' }], // Start with one input
  },
}

// New Input Nodes
export const constantNodeDef: NodeDefinition = {
  type: 'constant',
  category: 'input',
  label: 'Constant',
  description: 'Output a constant value',
  inputs: [],
  outputs: [
    { id: 'value', label: 'Value', type: 'number' },
  ],
  defaultData: {
    label: 'Constant',
    value: 1,
  },
}

// Audio Condition Node
export const audioConditionNodeDef: NodeDefinition = {
  type: 'audioCondition',
  category: 'feature',
  label: 'Audio Conditions',
  description: 'Extract audio conditions (beat, silence, etc)',
  inputs: [],
  outputs: [
    { id: 'isBeat', label: 'Beat', type: 'number' },
    { id: 'isBeatDrop', label: 'Drop', type: 'number' },
    { id: 'isSilent', label: 'Silent', type: 'number' },
    { id: 'isPlaying', label: 'Playing', type: 'number' },
    { id: 'energy', label: 'Energy', type: 'number' },
    { id: 'bpm', label: 'CPM', type: 'number' },
  ],
  defaultData: {
    label: 'Audio Conditions',
  },
}

// Comparison Node
export const compareNodeDef: NodeDefinition = {
  type: 'compare',
  category: 'math',
  label: 'Compare',
  description: 'Compare two values',
  inputs: [
    { id: 'a', label: 'A', type: 'number' },
    { id: 'b', label: 'B', type: 'number' },
  ],
  outputs: [
    { id: 'result', label: 'Result', type: 'number' },
  ],
  defaultData: {
    label: 'Compare',
    operation: 'greater', // greater, less, equal, notEqual, greaterEqual, lessEqual
  },
}

// Logic Gate Node
export const logicGateNodeDef: NodeDefinition = {
  type: 'logicGate',
  category: 'math',
  label: 'Logic',
  description: 'Boolean logic operations',
  inputs: [
    { id: 'a', label: 'A', type: 'number' },
    { id: 'b', label: 'B', type: 'number' },
  ],
  outputs: [
    { id: 'result', label: 'Result', type: 'number' },
  ],
  defaultData: {
    label: 'Logic',
    operation: 'and', // and, or, not, xor
  },
}

// Switch (If-Then-Else) Node
export const switchNodeDef: NodeDefinition = {
  type: 'switch',
  category: 'math',
  label: 'Switch',
  description: 'If-Then-Else logic',
  inputs: [
    { id: 'condition', label: 'Cond', type: 'number' },
    { id: 'trueVal', label: 'True', type: 'number' },
    { id: 'falseVal', label: 'False', type: 'number' },
  ],
  outputs: [
    { id: 'result', label: 'Result', type: 'number' },
  ],
  defaultData: {
    label: 'Switch',
    },
}

// Output Nodes
export const gridRendererNodeDef: NodeDefinition = {
  type: 'gridRenderer',
  category: 'output',
  label: 'Grid Renderer',
  description: 'Visualize audio on a grid',
  inputs: [],
  outputs: [],
  defaultData: {
    label: 'Grid Renderer',
    gridSize: 128,
    showPreview: true,
  },
}

// Output Nodes - Value Visualizer
export const valueVisualizerNodeDef: NodeDefinition = {
  type: 'valueVisualizer',
  category: 'output',
  label: 'Value Visualizer',
  description: 'Display incoming value for debugging',
  inputs: [
    { id: 'value', label: 'Value', type: 'number' },
  ],
  outputs: [],
  defaultData: {
    label: 'Value',
    min: 0,
    max: 1,
    currentValue: 0,
  },
}

export const graphNodeDef: NodeDefinition = {
  type: 'graph',
  category: 'output',
  label: 'Graph',
  description: 'Visualize value over time',
  inputs: [
    { id: 'value', label: 'Value', type: 'number' },
  ],
  outputs: [
    { id: 'output', label: 'Output', type: 'number' },
  ],
  defaultData: {
    label: 'Graph',
  },
}

export const customScriptNodeDef: NodeDefinition = {
  type: 'customScript',
  category: 'math',
  label: 'Custom Script',
  description: 'Run JS Code',
  inputs: [
    { id: 'input', label: 'Input', type: 'number' },
  ],
  outputs: [
    { id: 'result', label: 'Result', type: 'number' },
  ],
  defaultData: {
    label: 'Custom JS',
    code: 'return input * 2;',
  },
}


// Node registry - ONLY include nodes that have corresponding React components
export const nodeDefinitions: Record<string, NodeDefinition> = {
  audioFile: audioFileNodeDef,
  constant: constantNodeDef,
  frequencySplitter: frequencySplitterNodeDef,
  audioCondition: audioConditionNodeDef,
  mapper: mapperNodeDef,
  mathOp: mathOpNodeDef,
  mathExpression: mathExpressionNodeDef,
  compare: compareNodeDef,
  logicGate: logicGateNodeDef,
  switch: switchNodeDef,
  gridRenderer: gridRendererNodeDef,
  valueVisualizer: valueVisualizerNodeDef,
  graph: graphNodeDef,
  customScript: customScriptNodeDef,
}

// Get nodes by category
export const getNodesByCategory = (category: string): NodeDefinition[] => {
  return Object.values(nodeDefinitions).filter(def => def.category === category)
}

// Generate unique node ID
let nodeIdCounter = 0
export const generateNodeId = (type: string): string => {
  nodeIdCounter++
  return `${type}_${nodeIdCounter}_${Date.now()}`
}

