import { EndNodeData } from '../../types/workflow';

interface Props {
  data: EndNodeData;
  onChange: (data: Partial<EndNodeData>) => void;
}

export default function EndNodeForm({ data, onChange }: Props) {
  return (
    <div className="node-form">
      <h3 className="form-title">🏁 End Node Configuration</h3>

      <div className="form-group">
        <label className="form-label">End Message</label>
        <textarea
          className="form-textarea"
          value={data.endMessage}
          onChange={(e) => onChange({ endMessage: e.target.value, label: e.target.value || 'End' })}
          placeholder="e.g., Onboarding process completed successfully"
          rows={3}
        />
      </div>

      <div className="form-group">
        <label className="form-label toggle-label">
          <span>Generate Summary Report</span>
          <div className="toggle-wrapper">
            <input
              type="checkbox"
              className="toggle-input"
              checked={data.summaryFlag}
              onChange={(e) => onChange({ summaryFlag: e.target.checked })}
            />
            <div className="toggle-slider" />
          </div>
        </label>
      </div>
    </div>
  );
}
