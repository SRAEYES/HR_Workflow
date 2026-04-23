import { TaskNodeData } from '../../types/workflow';
import KeyValueEditor from './KeyValueEditor';

interface Props {
  data: TaskNodeData;
  onChange: (data: Partial<TaskNodeData>) => void;
}

export default function TaskNodeForm({ data, onChange }: Props) {
  return (
    <div className="node-form">
      <h3 className="form-title">📋 Task Node Configuration</h3>

      <div className="form-group">
        <label className="form-label">
          Title <span className="required">*</span>
        </label>
        <input
          type="text"
          className="form-input"
          value={data.title}
          onChange={(e) => onChange({ title: e.target.value, label: e.target.value })}
          placeholder="e.g., Collect Employee Documents"
          required
        />
        {!data.title.trim() && <span className="form-error">Title is required</span>}
      </div>

      <div className="form-group">
        <label className="form-label">Description</label>
        <textarea
          className="form-textarea"
          value={data.description}
          onChange={(e) => onChange({ description: e.target.value })}
          placeholder="Describe this task..."
          rows={3}
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Assignee</label>
          <input
            type="text"
            className="form-input"
            value={data.assignee}
            onChange={(e) => onChange({ assignee: e.target.value })}
            placeholder="e.g., John Doe"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Due Date</label>
          <input
            type="date"
            className="form-input"
            value={data.dueDate}
            onChange={(e) => onChange({ dueDate: e.target.value })}
          />
        </div>
      </div>

      <KeyValueEditor
        label="Custom Fields"
        pairs={data.customFields || []}
        onChange={(customFields) => onChange({ customFields })}
      />
    </div>
  );
}
