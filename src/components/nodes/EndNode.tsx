import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const EndNode = memo(({ data, selected }: any) => {
  return (
    <div className={`custom-node end-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} className="handle handle-target" />
      <div className="node-icon">🏁</div>
      <div className="node-content">
        <div className="node-type-badge end">END</div>
        <div className="node-title">{data.endMessage || 'End'}</div>
        {data.summaryFlag && <div className="node-subtitle">📊 Summary enabled</div>}
      </div>
    </div>
  );
});

EndNode.displayName = 'EndNode';
export default EndNode;
