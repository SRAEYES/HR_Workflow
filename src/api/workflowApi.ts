import {
  AutomationAction,
  SerializedWorkflow,
  SimulationResult,
  SimulationStep,
  ValidationError,
  WorkflowNodeType,
} from '../types/workflow';
import { MOCK_AUTOMATIONS } from './mockData';

// ============================================================
// Mock API Layer - simulates backend endpoints
// ============================================================

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

/**
 * GET /automations
 * Returns available automated actions
 */
export async function fetchAutomations(): Promise<AutomationAction[]> {
  await delay(300);
  return [...MOCK_AUTOMATIONS];
}

/**
 * Validate the workflow graph structure
 */
export function validateWorkflow(workflow: SerializedWorkflow): ValidationError[] {
  const errors: ValidationError[] = [];
  const { nodes, edges } = workflow;

  // Must have at least one start node
  const startNodes = nodes.filter((n) => n.type === 'start');
  if (startNodes.length === 0) {
    errors.push({ message: 'Workflow must have at least one Start node.', severity: 'error' });
  }
  if (startNodes.length > 1) {
    errors.push({ message: 'Workflow should have only one Start node.', severity: 'warning' });
  }

  // Must have at least one end node
  const endNodes = nodes.filter((n) => n.type === 'end');
  if (endNodes.length === 0) {
    errors.push({ message: 'Workflow must have at least one End node.', severity: 'error' });
  }

  // Start node should have no incoming edges
  for (const start of startNodes) {
    const hasIncoming = edges.some((e) => e.target === start.id);
    if (hasIncoming) {
      errors.push({
        nodeId: start.id,
        message: 'Start node should not have incoming connections.',
        severity: 'error',
      });
    }
  }

  // End node should have no outgoing edges
  for (const end of endNodes) {
    const hasOutgoing = edges.some((e) => e.source === end.id);
    if (hasOutgoing) {
      errors.push({
        nodeId: end.id,
        message: 'End node should not have outgoing connections.',
        severity: 'error',
      });
    }
  }

  // Check for disconnected nodes (no edges at all)
  for (const node of nodes) {
    const hasConnection = edges.some((e) => e.source === node.id || e.target === node.id);
    if (!hasConnection && nodes.length > 1) {
      errors.push({
        nodeId: node.id,
        message: `Node "${node.data.label}" is not connected to the workflow.`,
        severity: 'warning',
      });
    }
  }

  // Check for cycles using DFS
  const adjacency: Record<string, string[]> = {};
  for (const node of nodes) {
    adjacency[node.id] = [];
  }
  for (const edge of edges) {
    if (adjacency[edge.source]) {
      adjacency[edge.source].push(edge.target);
    }
  }

  const visited = new Set<string>();
  const recStack = new Set<string>();

  function hasCycle(nodeId: string): boolean {
    visited.add(nodeId);
    recStack.add(nodeId);
    for (const neighbor of adjacency[nodeId] || []) {
      if (!visited.has(neighbor)) {
        if (hasCycle(neighbor)) return true;
      } else if (recStack.has(neighbor)) {
        return true;
      }
    }
    recStack.delete(nodeId);
    return false;
  }

  for (const node of nodes) {
    if (!visited.has(node.id)) {
      if (hasCycle(node.id)) {
        errors.push({ message: 'Workflow contains a cycle, which is not allowed.', severity: 'error' });
        break;
      }
    }
  }

  // Task nodes must have a title
  for (const node of nodes) {
    if (node.type === 'task' && node.data.type === 'task' && !node.data.title.trim()) {
      errors.push({
        nodeId: node.id,
        message: 'Task node must have a title.',
        severity: 'error',
      });
    }
  }

  return errors;
}

/**
 * POST /simulate
 * Simulates workflow execution step by step
 */
export async function simulateWorkflow(workflow: SerializedWorkflow): Promise<SimulationResult> {
  await delay(800);

  const errors = validateWorkflow(workflow);
  const criticalErrors = errors.filter((e) => e.severity === 'error');

  if (criticalErrors.length > 0) {
    return {
      success: false,
      steps: [],
      totalDuration: 0,
      errors: criticalErrors.map((e) => e.message),
      warnings: errors.filter((e) => e.severity === 'warning').map((e) => e.message),
    };
  }

  const { nodes, edges } = workflow;
  const steps: SimulationStep[] = [];

  // Build adjacency for traversal
  const adjacency: Record<string, string[]> = {};
  for (const node of nodes) {
    adjacency[node.id] = [];
  }
  for (const edge of edges) {
    if (adjacency[edge.source]) {
      adjacency[edge.source].push(edge.target);
    }
  }

  // Find start node
  const startNode = nodes.find((n) => n.type === 'start');
  if (!startNode) {
    return { success: false, steps: [], totalDuration: 0, errors: ['No start node found.'], warnings: [] };
  }

  // BFS traversal
  const visited = new Set<string>();
  const queue: string[] = [startNode.id];
  let time = 0;

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    if (visited.has(currentId)) continue;
    visited.add(currentId);

    const node = nodes.find((n) => n.id === currentId);
    if (!node) continue;

    const duration = getStepDuration(node.type as WorkflowNodeType);
    time += duration;

    const step: SimulationStep = {
      nodeId: node.id,
      nodeType: node.type as WorkflowNodeType,
      label: node.data.label || node.type,
      status: getStepStatus(node.type as WorkflowNodeType),
      message: getStepMessage(node.type as WorkflowNodeType, node.data),
      timestamp: new Date(Date.now() + time).toISOString(),
      duration,
    };

    steps.push(step);

    for (const neighbor of adjacency[currentId] || []) {
      if (!visited.has(neighbor)) {
        queue.push(neighbor);
      }
    }
  }

  return {
    success: true,
    steps,
    totalDuration: time,
    errors: [],
    warnings: errors.filter((e) => e.severity === 'warning').map((e) => e.message),
  };
}

function getStepDuration(type: WorkflowNodeType): number {
  const durations: Record<WorkflowNodeType, number> = {
    start: 100,
    task: 2000,
    approval: 3000,
    automatedStep: 500,
    end: 100,
  };
  return durations[type] || 500;
}

function getStepStatus(type: WorkflowNodeType): SimulationStep['status'] {
  // Simulate some realistic statuses
  if (type === 'approval') {
    return Math.random() > 0.2 ? 'success' : 'warning';
  }
  return 'success';
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getStepMessage(type: WorkflowNodeType, data: any): string {
  switch (type) {
    case 'start':
      return `Workflow "${data.title || 'Untitled'}" initiated.`;
    case 'task':
      return `Task "${data.title}" assigned to ${data.assignee || 'unassigned'}. Due: ${data.dueDate || 'N/A'}.`;
    case 'approval':
      return `Approval requested from ${data.approverRole || 'Manager'}. Threshold: ${data.autoApproveThreshold ?? 'N/A'}.`;
    case 'automatedStep':
      return `Executing automated action: ${data.title || data.actionId || 'Unknown'}.`;
    case 'end':
      return `Workflow completed. ${data.endMessage || ''}`;
    default:
      return 'Step executed.';
  }
}
