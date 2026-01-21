// ============================================================================
// Editor State Store (React Flow nodes, edges, viewport)
// ============================================================================

import { create } from 'zustand'
import { 
  type Edge, 
  type Node, 
  type OnNodesChange, 
  type OnEdgesChange,
  type OnConnect,
  type Viewport,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
} from '@xyflow/react'
import type { BaseNodeData } from '@core/types'

interface EditorStore {
  // React Flow state
  nodes: Node<BaseNodeData>[]
  edges: Edge[]
  
  // Viewport
  viewport: Viewport
  setViewport: (viewport: Viewport) => void
  
  // Selection
  selectedNodes: string[] // IDs
  


  // Fullscreen mode
  isFullscreen: boolean
  
  // Actions
  onNodesChange: OnNodesChange<Node<BaseNodeData>>
  onEdgesChange: OnEdgesChange
  onConnect: OnConnect
  
  setNodes: (nodes: Node<BaseNodeData>[]) => void
  setEdges: (edges: Edge[]) => void
  addNode: (node: Node<BaseNodeData>) => void
  removeNode: (nodeId: string) => void
  updateNodeData: (nodeId: string, data: Partial<BaseNodeData>) => void
  
  setSelectedNodeIds: (ids: string[]) => void
  setFullscreen: (isFullscreen: boolean) => void
  toggleFullscreen: () => void

  // UI State
  showWelcomeModal: boolean
  setShowWelcomeModal: (show: boolean) => void
  
  // Project Persistence
  isDirty: boolean
  saveProject: () => { nodes: Node<BaseNodeData>[], edges: Edge[] }
  loadProject: (data: { nodes: Node<BaseNodeData>[], edges: Edge[] }) => void
  
  resetEditor: () => void
}

const initialNodes: Node<BaseNodeData>[] = []
const initialEdges: Edge[] = []

export const useEditorStore = create<EditorStore>((set, get) => ({
  nodes: initialNodes,
  edges: initialEdges,
  viewport: { x: 0, y: 0, zoom: 1 },
  selectedNodes: [],
  isFullscreen: false,
  isDirty: false,

  setViewport: (viewport) => set({ viewport }),
  
  onNodesChange: (changes) => {
    set({ 
      nodes: applyNodeChanges(changes, get().nodes),
      isDirty: true
    })
  },
  
  onEdgesChange: (changes) => {
    set({ 
      edges: applyEdgeChanges(changes, get().edges),
      isDirty: true
    })
  },
  
  onConnect: (connection) => {
    set({ 
      edges: addEdge(connection, get().edges),
      isDirty: true
    })
  },
  
  setNodes: (nodes) => set({ nodes }), // Programmatic set usually doesn't mark dirty unless explicit
  setEdges: (edges) => set({ edges }),
  
  addNode: (node) => {
    set({ 
      nodes: [...get().nodes, node],
      isDirty: true
    })
  },
  
  removeNode: (nodeId) => {
    set({ 
      nodes: get().nodes.filter(n => n.id !== nodeId),
      edges: get().edges.filter(e => e.source !== nodeId && e.target !== nodeId),
      isDirty: true
    })
  },
  
  updateNodeData: (nodeId, data) => {
    set({
      nodes: get().nodes.map(node => 
        node.id === nodeId 
          ? { ...node, data: { ...node.data, ...data } }
          : node
      ),
      isDirty: true
    })
  },
  
  setSelectedNodeIds: (ids) => set({ selectedNodes: ids }),
  
  setFullscreen: (isFullscreen) => set({ isFullscreen }),
  
  toggleFullscreen: () => set({ isFullscreen: !get().isFullscreen }),
  
  showWelcomeModal: true,
  setShowWelcomeModal: (show) => set({ showWelcomeModal: show }),

  saveProject: () => {
    const state = get()
    set({ isDirty: false })
    return { nodes: state.nodes, edges: state.edges }
  },

  loadProject: (data) => {
    set({
      nodes: data.nodes || [],
      edges: data.edges || [],
      isDirty: false
    })
  },
  
  resetEditor: () => set({
    nodes: initialNodes,
    edges: initialEdges,
    viewport: { x: 0, y: 0, zoom: 1 },
    selectedNodes: [],
    isFullscreen: false,
    isDirty: false,
  }),
}))
