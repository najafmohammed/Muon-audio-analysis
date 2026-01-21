

# Muon Audio Analyzer

Muon is a node-based real-time audio analysis and visualization engine built with React Flow. It allows users to create  audio analysis pipelines and map them to dynamic visualizers using a modular node graph interface. Initial template is entirely vibe coded. 

Just hit play button or spacebar to start.

![Preview](/public/img.png)

## 🎵 Features

- **Node-Based Workflow**: Connect nodes to build custom audio processing chains.
- **Real-Time Analysis**: Extracts FFT, RMS, spectral centroid, beat detection, and more using [Meyda](https://meyda.js.org/).
- **Modular Node Library**:
    - **Inputs**: `Audio File`, `Constant`.
    - **Audio Analysis**: `Audio Analyzer`, `Frequency Splitter`, `Beat Detector`, `Audio Conditions`.
    - **Math & Logic**: `Math Operator`, `Math Expression`, `Mapper`, `Smoother`, `Comparison`, `Logic Gate`, `Switch`.
    - **Advanced**: `Custom JS Script` for custom logic.
    - **Outputs**: `Grid Renderer`, `Time-Series Graph`, `Value Visualizer`.
- **Interactive Editor**: Drag-and-drop node palette, context menus, and real-time parameter tweaking.
- **Performance Optimized**: Uses Three.js for rendering intensive visualizations and optimized React Flow graph execution.

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later recommended)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/muon-visualizer.git
   cd muon-visualizer
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   ```

## 🛠️ Tech Stack

- **Framework**: [React](https://reactjs.org/) + [Vite](https://vitejs.dev/)
- **Node Graph**: [@xyflow/react](https://reactflow.dev/)
- **Audio Processing**: [Meyda](https://meyda.js.org/)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **3D/Rendering**: [Three.js](https://threejs.org/) + [@react-three/fiber](https://github.com/pmndrs/react-three-fiber)
- **Type Safety**: [TypeScript](https://www.typescriptlang.org/)

## 📖 How it Works

1. **Audio Input**: Load an audio file via the "Audio File" node.
2. **Analysis**: Connect the audio output to "Audio Analyzer" or "Frequency Splitter" nodes to extract features.
3. **Processing**: Use math nodes (Add, Multiply, Mapper) to scale and condition the extracted data.
4. **Visualization**: Route the processed values to a "Grid Renderer" or "Graph" node to see the results in real-time.

## 📖 


## 📜 License

This project is licensed under the MIT License.
