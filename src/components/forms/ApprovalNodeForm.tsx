import { ApprovalNodeData } from '../../types/workflow';
import { APPROVER_ROLES } from '../../api/mockData';

interface Props {
  data: ApprovalNodeData;
  onChange: (data: Partial<ApprovalNodeData>) => void;
}

export default function ApprovalNodeForm({ data, onChange }: Props) {
  return (
    <div className="node-form">
      <h3 className="form-title">✅ Approval Node Configuration</h3>

      <div className="form-group">
        <label className="form-label">Title</label>
        <input
          type="text"
          className="form-input"
          value={data.title}
          onChange={(e) => onChange({ title: e.target.value, label: e.target.value })}
          placeholder="e.g., Manager Approval"
        />
      </div>

      <div className="form-group">
        <label className="form-label">Approver Role</label>
        <select
          className="form-select"
          value={data.approverRole}
          onChange={(e) => onChange({ approverRole: e.target.value })}
        >
          <option value="">Select Role...</option>
          {APPROVER_ROLES.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">Auto-Approve Threshold</label>
        <input
          type="number"
          className="form-input"
          value={data.autoApproveThreshold ?? ''}
          onChange={(e) => onChange({ autoApproveThreshold: Number(e.target.value) })}
          placeholder="e.g., 5000"
          min={0}
        />
        <span className="form-hint">Requests below this value are auto-approved</span>
      </div>
    </div>
  );
}
