# HR Workflow Designer Prototype

A functional, premium HR Workflow Designer built with React and React Flow.

## Architecture

- **Modular Components**: Separated into `canvas`, `forms`, `nodes`, and `simulation` layers.
- **Custom Hooks**: 
  - `useWorkflow`: Core graph state management.
  - `useSimulation`: BFS traversal and validation logic.
  - `useUndoRedo`: Snapshot management for history.
- **Design System**: Comprehensive dark-themed CSS system using modern typography and HSL color palettes.

## Features Checklist

- [x] Visual Canvas with 5 custom node types.
- [x] Configurable node properties with dynamic forms.
- [x] Mock API for simulation and automations.
- [x] Step-by-step execution timeline with status indicators.
- [x] Graph validation (cycles, connectivity).
- [x] Undo/Redo & Import/Export functionality.

## Getting Started

1. `npm install`
2. `npm run dev`
3. Access http://localhost:5173 (or current port)

## Design Decisions

- **React Flow**: Chosen for its robust event handling and extensibility for custom nodes.
- **Mock API**: Simulates server latency to demonstrate loading states and asynchronous automation tasks.
- **Validation**: Visual cues like "shaking" nodes on error improve UX during the design phase.

## Future Enhancements

- Real-time collaboration.
- Complex branching (if/else) node logic.
- Integration with real HR systems (Workday, etc.).
