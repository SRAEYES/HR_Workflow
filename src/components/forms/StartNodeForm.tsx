import { StartNodeData } from '../../types/workflow';
import KeyValueEditor from './KeyValueEditor';

interface Props {
  data: StartNodeData;
  onChange: (data: Partial<StartNodeData>) => void;
}

export default function StartNodeForm({ data, onChange }: Props) {
  return (
    <div className="node-form">
      <h3 className="form-title">🚀 Start Node Configuration</h3>

      <div className="form-group">
        <label className="form-label">Title</label>
        <input
          type="text"
          className="form-input"
          value={data.title}
          onChange={(e) => onChange({ title: e.target.value, label: e.target.value })}
          placeholder="e.g., Employee Onboarding Start"
        />
      </div>

      <KeyValueEditor
        label="Metadata"
        pairs={data.metadata || []}
        onChange={(metadata) => onChange({ metadata })}
      />
    </div>
  );
}
