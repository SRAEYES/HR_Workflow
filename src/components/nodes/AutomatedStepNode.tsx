import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const AutomatedStepNode = memo(({ data, selected }: any) => {
  return (
    <div className={`custom-node automated-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} className="handle handle-target" />
      <div className="node-icon">⚡</div>
      <div className="node-content">
        <div className="node-type-badge automated">AUTO</div>
        <div className="node-title">{data.title || 'Automated Step'}</div>
        {data.actionId && <div className="node-subtitle">🔧 {data.actionId}</div>}
      </div>
      <Handle type="source" position={Position.Bottom} className="handle handle-source" />
    </div>
  );
});

AutomatedStepNode.displayName = 'AutomatedStepNode';
export default AutomatedStepNode;
