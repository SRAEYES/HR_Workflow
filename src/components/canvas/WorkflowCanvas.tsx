import { useCallback, useRef, DragEvent, useEffect, useState, useMemo } from 'react';
import {
  ReactFlow,
  Controls,
  MiniMap,
  Background,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Node,
  Edge,
  ReactFlowProvider,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { v4 as uuidv4 } from 'uuid';
import { nodeTypes } from '../nodes/nodeTypes';
import Sidebar from './Sidebar';
import FormPanel from '../forms/FormPanel';
import SimulationPanel from '../simulation/SimulationPanel';
import { useAutomations } from '../../hooks/useAutomations';
import { useSimulation } from '../../hooks/useSimulation';
import { useUndoRedo } from '../../hooks/useUndoRedo';
import type {
  WorkflowNodeData,
  StartNodeData,
  TaskNodeData,
  ApprovalNodeData,
  AutomatedStepNodeData,
  EndNodeData,
  SerializedWorkflow,
  WorkflowNodeType,
  ValidationError,
} from '../../types/workflow';

// Default data factories for each node type
function createDefaultData(type: WorkflowNodeType, label: string): WorkflowNodeData {
  switch (type) {
    case 'start':
      return { type: 'start', label, title: label, metadata: [] } as StartNodeData;
    case 'task':
      return {
        type: 'task', label, title: label, description: '', assignee: '', dueDate: '', customFields: [],
      } as TaskNodeData;
    case 'approval':
      return {
        type: 'approval', label, title: label, approverRole: '', autoApproveThreshold: 0,
      } as ApprovalNodeData;
    case 'automatedStep':
      return {
        type: 'automatedStep', label, title: label, actionId: '', actionParams: {},
      } as AutomatedStepNodeData;
    case 'end':
      return { type: 'end', label, endMessage: '', summaryFlag: false } as EndNodeData;
    default:
      return { type: 'start', label, title: label, metadata: [] } as StartNodeData;
  }
}

const initialNodes: Node[] = [];
const initialEdges: Edge[] = [];

function WorkflowCanvasInner() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [showSimPanel, setShowSimPanel] = useState(false);
  const { screenToFlowPosition } = useReactFlow();

  // Hooks
  const { automations, loadAutomations } = useAutomations();
  const { result, validationErrors, loading, simulate, clearSimulation } = useSimulation();
  const { takeSnapshot, undo, redo, canUndo, canRedo } = useUndoRedo();

  // Validation errors mapped by node ID
  const nodeValidationMap = useMemo(() => {
    const map: Record<string, ValidationError[]> = {};
    for (const err of validationErrors) {
      if (err.nodeId) {
        if (!map[err.nodeId]) map[err.nodeId] = [];
        map[err.nodeId].push(err);
      }
    }
    return map;
  }, [validationErrors]);

  useEffect(() => {
    loadAutomations();
  }, [loadAutomations]);

  // Snapshot on changes
  useEffect(() => {
    if (nodes.length > 0 || edges.length > 0) {
      takeSnapshot(nodes, edges);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodes.length, edges.length]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        const prev = undo(nodes, edges);
        if (prev) {
          setNodes(prev.nodes);
          setEdges(prev.edges);
        }
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'z' && e.shiftKey) {
        e.preventDefault();
        const next = redo(nodes, edges);
        if (next) {
          setNodes(next.nodes);
          setEdges(next.edges);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nodes, edges, undo, redo, setNodes, setEdges]);

  // Connect edges
  const onConnect = useCallback(
    (connection: Connection) => {
      setEdges((eds) => addEdge({
        ...connection,
        animated: true,
        style: { stroke: '#6366f1', strokeWidth: 2 },
      }, eds));
    },
    [setEdges]
  );

  // Drop handler
  const onDrop = useCallback(
    (event: DragEvent) => {
      event.preventDefault();
      const dataStr = event.dataTransfer.getData('application/reactflow');
      if (!dataStr) return;

      const item = JSON.parse(dataStr);
      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode: Node = {
        id: uuidv4(),
        type: item.type,
        position,
        data: createDefaultData(item.type, item.label) as any,
      };

      setNodes((nds) => [...nds, newNode]);
    },
    [screenToFlowPosition, setNodes]
  );

  const onDragOver = useCallback((event: DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  // Node selection
  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);

  // Update node data from form
  const onUpdateNode = useCallback(
    (id: string, data: Partial<WorkflowNodeData>) => {
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === id) {
            const updatedData = { ...node.data, ...data };
            return { ...node, data: updatedData };
          }
          return node;
        })
      );
      setSelectedNode((prev) => {
        if (prev && prev.id === id) {
          return { ...prev, data: { ...prev.data, ...data } };
        }
        return prev;
      });
    },
    [setNodes]
  );

  // Delete node
  const onDeleteNode = useCallback(
    (id: string) => {
      setNodes((nds) => nds.filter((n) => n.id !== id));
      setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
      setSelectedNode(null);
    },
    [setNodes, setEdges]
  );

  // Serialize workflow
  const serializeWorkflow = useCallback((): SerializedWorkflow => {
    return {
      nodes: nodes.map((n) => ({
        id: n.id,
        type: (n.type || 'task') as WorkflowNodeType,
        position: n.position,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        data: n.data as any,
      })),
      edges: edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
      })),
    };
  }, [nodes, edges]);

  // Simulate
  const handleSimulate = useCallback(async () => {
    setShowSimPanel(true);
    await simulate(serializeWorkflow());
  }, [simulate, serializeWorkflow]);

  // Export
  const handleExport = useCallback(() => {
    const workflow = serializeWorkflow();
    const blob = new Blob([JSON.stringify(workflow, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workflow.json';
    a.click();
    URL.revokeObjectURL(url);
  }, [serializeWorkflow]);

  // Import
  const handleImport = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const workflow: SerializedWorkflow = JSON.parse(ev.target?.result as string);
          setNodes(
            workflow.nodes.map((n) => ({
              id: n.id,
              type: n.type,
              position: n.position,
              data: n.data as any,
            }))
          );
          setEdges(
            workflow.edges.map((e) => ({
              id: e.id,
              source: e.source,
              target: e.target,
              animated: true,
              style: { stroke: '#6366f1', strokeWidth: 2 },
            }))
          );
        } catch {
          alert('Invalid workflow JSON file');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  }, [setNodes, setEdges]);

  // Apply validation badges to nodes
  const styledNodes = useMemo(() => {
    return nodes.map((node) => {
      const errors = nodeValidationMap[node.id];
      if (errors && errors.length > 0) {
        return {
          ...node,
          className: errors.some((e) => e.severity === 'error') ? 'node-has-error' : 'node-has-warning',
        };
      }
      return node;
    });
  }, [nodes, nodeValidationMap]);

  return (
    <div className="app-layout">
      <header className="app-header">
        <div className="header-left">
          <h1 className="app-title">
            <span className="title-icon">⚙️</span>
            HR Workflow Designer
          </h1>
          <span className="header-badge">Prototype</span>
        </div>
        <div className="header-actions">
          <button className="btn btn-ghost btn-sm" onClick={() => { const p = undo(nodes, edges); if (p) { setNodes(p.nodes); setEdges(p.edges); } }} disabled={!canUndo} title="Undo (⌘Z)">
            ↩ Undo
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => { const n = redo(nodes, edges); if (n) { setNodes(n.nodes); setEdges(n.edges); } }} disabled={!canRedo} title="Redo (⌘⇧Z)">
            ↪ Redo
          </button>
          <div className="header-divider" />
          <button className="btn btn-secondary btn-sm" onClick={handleExport}>
            📤 Export JSON
          </button>
          <button className="btn btn-secondary btn-sm" onClick={handleImport}>
            📥 Import JSON
          </button>
          <div className="header-divider" />
          <button
            className={`btn btn-sm ${showSimPanel ? 'btn-primary active' : 'btn-primary'}`}
            onClick={() => setShowSimPanel(!showSimPanel)}
          >
            🧪 {showSimPanel ? 'Hide Sandbox' : 'Show Sandbox'}
          </button>
        </div>
      </header>

      <div className="app-body">
        <Sidebar />

        <div className="canvas-container" ref={reactFlowWrapper}>
          <ReactFlow
            nodes={styledNodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            nodeTypes={nodeTypes}
            fitView
            deleteKeyCode="Backspace"
            className="workflow-canvas"
            defaultEdgeOptions={{
              animated: true,
              style: { stroke: '#6366f1', strokeWidth: 2 },
            }}
          >
            <Controls className="flow-controls" />
            <MiniMap
              className="flow-minimap"
              nodeColor={(node) => {
                switch (node.type) {
                  case 'start': return '#10b981';
                  case 'task': return '#3b82f6';
                  case 'approval': return '#f59e0b';
                  case 'automatedStep': return '#8b5cf6';
                  case 'end': return '#ef4444';
                  default: return '#6b7280';
                }
              }}
              maskColor="rgba(15, 23, 42, 0.6)"
            />
            <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#334155" />
          </ReactFlow>

          {/* Node count badge */}
          <div className="canvas-stats">
            <span>Nodes: {nodes.length}</span>
            <span>Edges: {edges.length}</span>
          </div>
        </div>

        <div className={`right-panel ${showSimPanel ? 'show-sim' : ''}`}>
          <FormPanel
            selectedNode={selectedNode}
            onUpdateNode={onUpdateNode}
            onDeleteNode={onDeleteNode}
            onClose={() => setSelectedNode(null)}
            automations={automations}
          />

          {showSimPanel && (
            <SimulationPanel
              result={result}
              validationErrors={validationErrors}
              loading={loading}
              onSimulate={handleSimulate}
              onExport={handleExport}
              onImport={handleImport}
              onClear={clearSimulation}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default function WorkflowCanvas() {
  return (
    <ReactFlowProvider>
      <WorkflowCanvasInner />
    </ReactFlowProvider>
  );
}
