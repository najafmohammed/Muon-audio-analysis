// Node exports
export { BaseNode } from './BaseNode'
export { nodeDefinitions, generateNodeId, getNodesByCategory } from './nodeTypes'

// Input nodes
export { AudioFileNode } from './input/AudioFileNode'
export { ConstantNode } from './input/ConstantNode'

// Feature nodes
export { FrequencySplitterNode } from './feature/FrequencySplitterNode'
export { AudioConditionNode } from './feature/AudioConditionNode'

// Math nodes
export { MapperNode } from './math/MapperNode'
export { MathOpNode } from './math/MathOpNode'
export { MathExpressionNode } from './math/MathExpressionNode'
export { CompareNode } from './math/CompareNode'
export { LogicGateNode } from './math/LogicGateNode'
// Logic nodes
export { CustomScriptNode } from './logic/CustomScriptNode'

// Output nodes
export { GridRendererNode } from './output/GridRendererNode'
export { ValueVisualizerNode } from './output/ValueVisualizerNode'
export { GraphNode } from './output/GraphNode'

// Node type map for React Flow
import type { NodeTypes } from '@xyflow/react'
import { AudioFileNode } from './input/AudioFileNode'
import { ConstantNode } from './input/ConstantNode'
import { FrequencySplitterNode } from './feature/FrequencySplitterNode'
import { AudioConditionNode } from './feature/AudioConditionNode'
import { MapperNode } from './math/MapperNode'
import { MathOpNode } from './math/MathOpNode'
import { MathExpressionNode } from './math/MathExpressionNode'
import { CompareNode } from './math/CompareNode'
import { LogicGateNode } from './math/LogicGateNode'
import { SwitchNode } from './math/SwitchNode'
import { CustomScriptNode } from './logic/CustomScriptNode'
import { GridRendererNode } from './output/GridRendererNode'
import { ValueVisualizerNode } from './output/ValueVisualizerNode'
import { GraphNode } from './output/GraphNode'

export const nodeTypes: NodeTypes = {
  audioFile: AudioFileNode,
  constant: ConstantNode,
  frequencySplitter: FrequencySplitterNode,
  audioCondition: AudioConditionNode,
  mapper: MapperNode,
  mathOp: MathOpNode,
  mathExpression: MathExpressionNode,
  compare: CompareNode,
  logicGate: LogicGateNode,
  switch: SwitchNode,
  customScript: CustomScriptNode,
  gridRenderer: GridRendererNode,
  valueVisualizer: ValueVisualizerNode,
  graph: GraphNode,
}
