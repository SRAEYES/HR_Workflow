import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const TaskNode = memo(({ data, selected }: any) => {
  return (
    <div className={`custom-node task-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} className="handle handle-target" />
      <div className="node-icon">📋</div>
      <div className="node-content">
        <div className="node-type-badge task">TASK</div>
        <div className="node-title">{data.title || 'Untitled Task'}</div>
        {data.assignee && <div className="node-subtitle">👤 {data.assignee}</div>}
        {data.dueDate && <div className="node-subtitle">📅 {data.dueDate}</div>}
      </div>
      <Handle type="source" position={Position.Bottom} className="handle handle-source" />
    </div>
  );
});

TaskNode.displayName = 'TaskNode';
export default TaskNode;
