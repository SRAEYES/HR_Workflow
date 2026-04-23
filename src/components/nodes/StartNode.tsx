import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const StartNode = memo(({ data, selected }: any) => {
  return (
    <div className={`custom-node start-node ${selected ? 'selected' : ''}`}>
      <div className="node-icon">🚀</div>
      <div className="node-content">
        <div className="node-type-badge start">START</div>
        <div className="node-title">{data.title || 'Start'}</div>
      </div>
      <Handle type="source" position={Position.Bottom} className="handle handle-source" />
    </div>
  );
});

StartNode.displayName = 'StartNode';
export default StartNode;
