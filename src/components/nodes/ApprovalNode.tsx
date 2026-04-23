import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ApprovalNode = memo(({ data, selected }: any) => {
  return (
    <div className={`custom-node approval-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} className="handle handle-target" />
      <div className="node-icon">✅</div>
      <div className="node-content">
        <div className="node-type-badge approval">APPROVAL</div>
        <div className="node-title">{data.title || 'Approval'}</div>
        {data.approverRole && <div className="node-subtitle">👔 {data.approverRole}</div>}
      </div>
      <Handle type="source" position={Position.Bottom} className="handle handle-source" />
    </div>
  );
});

ApprovalNode.displayName = 'ApprovalNode';
export default ApprovalNode;
