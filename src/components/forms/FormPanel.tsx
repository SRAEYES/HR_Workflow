import { Node } from '@xyflow/react';
import {
  WorkflowNodeData,
  AutomationAction,
} from '../../types/workflow';
import StartNodeForm from './StartNodeForm';
import TaskNodeForm from './TaskNodeForm';
import ApprovalNodeForm from './ApprovalNodeForm';
import AutomatedStepNodeForm from './AutomatedStepNodeForm';
import EndNodeForm from './EndNodeForm';

interface Props {
  selectedNode: Node | null;
  onUpdateNode: (id: string, data: Partial<WorkflowNodeData>) => void;
  onDeleteNode: (id: string) => void;
  onClose: () => void;
  automations: AutomationAction[];
}

export default function FormPanel({ selectedNode, onUpdateNode, onDeleteNode, onClose, automations }: Props) {
  if (!selectedNode) {
    return (
      <div className="form-panel empty-panel">
        <div className="empty-state">
          <div className="empty-icon">📝</div>
          <h3>Node Configuration</h3>
          <p>Select a node on the canvas to configure its properties</p>
        </div>
      </div>
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data = selectedNode.data as any;
  const nodeType = data.type || selectedNode.type;

  const handleChange = (partial: Partial<WorkflowNodeData>) => {
    onUpdateNode(selectedNode.id, partial);
  };

  const renderForm = () => {
    switch (nodeType) {
      case 'start':
        return <StartNodeForm data={data} onChange={handleChange} />;
      case 'task':
        return <TaskNodeForm data={data} onChange={handleChange} />;
      case 'approval':
        return <ApprovalNodeForm data={data} onChange={handleChange} />;
      case 'automatedStep':
        return (
          <AutomatedStepNodeForm
            data={data}
            onChange={handleChange}
            automations={automations}
          />
        );
      case 'end':
        return <EndNodeForm data={data} onChange={handleChange} />;
      default:
        return <p>Unknown node type</p>;
    }
  };

  return (
    <div className="form-panel">
      <div className="form-panel-header">
        <h2>Edit Node</h2>
        <div className="form-panel-actions">
          <button className="btn btn-danger btn-sm" onClick={() => onDeleteNode(selectedNode.id)}>
            🗑 Delete
          </button>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>
            ✕
          </button>
        </div>
      </div>
      <div className="form-panel-body">
        {renderForm()}
      </div>
      <div className="form-panel-footer">
        <span className="node-id-label">ID: {selectedNode.id.slice(0, 8)}...</span>
      </div>
    </div>
  );
}
