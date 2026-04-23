// Core Types & Interfaces for HR Workflow Designer

export type WorkflowNodeType = 'start' | 'task' | 'approval' | 'automatedStep' | 'end';

export interface DragNodeItem {
  type: WorkflowNodeType;
  label: string;
  icon: string;
  description: string;
}

export interface KeyValuePair {
  key: string;
  value: string;
}

export interface StartNodeData {
  type: 'start';
  label: string;
  title: string;
  metadata: KeyValuePair[];
}

export interface TaskNodeData {
  type: 'task';
  label: string;
  title: string;
  description: string;
  assignee: string;
  dueDate: string;
  customFields: KeyValuePair[];
}

export interface ApprovalNodeData {
  type: 'approval';
  label: string;
  title: string;
  approverRole: string;
  autoApproveThreshold: number;
}

export interface AutomatedStepNodeData {
  type: 'automatedStep';
  label: string;
  title: string;
  actionId: string;
  actionParams: Record<string, string>;
}

export interface EndNodeData {
  type: 'end';
  label: string;
  endMessage: string;
  summaryFlag: boolean;
}

export type WorkflowNodeData =
  | StartNodeData
  | TaskNodeData
  | ApprovalNodeData
  | AutomatedStepNodeData
  | EndNodeData;

export interface AutomationAction {
  id: string;
  label: string;
  params: string[];
}

export interface SimulationStep {
  nodeId: string;
  nodeType: WorkflowNodeType;
  label: string;
  status: 'success' | 'warning' | 'error' | 'pending';
  message: string;
  timestamp: string;
  duration: number; // ms
}

export interface SimulationResult {
  success: boolean;
  steps: SimulationStep[];
  totalDuration: number;
  errors: string[];
  warnings: string[];
}

export interface ValidationError {
  nodeId?: string;
  message: string;
  severity: 'error' | 'warning';
}

export interface SerializedWorkflow {
  nodes: Array<{
    id: string;
    type: WorkflowNodeType;
    position: { x: number; y: number };
    data: WorkflowNodeData;
  }>;
  edges: Array<{
    id: string;
    source: string;
    target: string;
  }>;
}
