// ============================================================================
// Node Types Tests
// ============================================================================

import { describe, it, expect } from 'vitest'
import { 
  nodeDefinitions, 
  generateNodeId, 
  getNodesByCategory 
} from '@nodes/nodeTypes'

describe('Node Types', () => {
  describe('nodeDefinitions', () => {
    it('should have all expected node types', () => {
      const expectedTypes = [
        'audioFile',
        'frequencySplitter',
        'mapper',
        'gridRenderer',
        'valueVisualizer',
      ]
      expectedTypes.forEach(type => {
        expect(nodeDefinitions).toHaveProperty(type)
      })
    })

    it('should have valid node definitions', () => {
      Object.values(nodeDefinitions).forEach(nodeDef => {
        expect(nodeDef.type).toBeDefined()
        expect(nodeDef.category).toBeDefined()
        expect(nodeDef.label).toBeDefined()
        expect(nodeDef.description).toBeDefined()
        expect(Array.isArray(nodeDef.inputs)).toBe(true)
        expect(Array.isArray(nodeDef.outputs)).toBe(true)
        expect(nodeDef.defaultData).toBeDefined()
      })
    })

    it('should have input nodes with outputs', () => {
      const inputNodes = Object.values(nodeDefinitions).filter(n => n.category === 'input')
      inputNodes.forEach(node => {
        expect(node.outputs.length).toBeGreaterThan(0)
      })
    })

    it('should have output nodes with inputs', () => {
      const outputNodes = Object.values(nodeDefinitions).filter(n => n.category === 'output')
      outputNodes.forEach(node => {
        expect(node.inputs.length).toBeGreaterThan(0)
      })
    })
  })

  describe('generateNodeId', () => {
    it('should generate unique IDs', () => {
      const id1 = generateNodeId('audioFile')
      const id2 = generateNodeId('audioFile')
      expect(id1).not.toBe(id2)
    })

    it('should include the node type in the ID', () => {
      const id = generateNodeId('mapper')
      expect(id).toContain('mapper')
    })
  })

  describe('getNodesByCategory', () => {
    it('should return nodes for a valid category', () => {
      const inputNodes = getNodesByCategory('input')
      expect(inputNodes.length).toBeGreaterThan(0)
      inputNodes.forEach(node => {
        expect(node.category).toBe('input')
      })
    })

    it('should return empty array for invalid category', () => {
      const nodes = getNodesByCategory('nonexistent')
      expect(nodes).toHaveLength(0)
    })

    it('should return math nodes', () => {
      const mathNodes = getNodesByCategory('math')
      expect(mathNodes.length).toBeGreaterThanOrEqual(1)
    })
  })
})
