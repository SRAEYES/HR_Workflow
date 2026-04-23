import { useEffect } from 'react';
import { AutomatedStepNodeData, AutomationAction } from '../../types/workflow';

interface Props {
  data: AutomatedStepNodeData;
  onChange: (data: Partial<AutomatedStepNodeData>) => void;
  automations: AutomationAction[];
}

export default function AutomatedStepNodeForm({ data, onChange, automations }: Props) {
  const selectedAction = automations.find((a) => a.id === data.actionId);

  // When action changes, reset params
  useEffect(() => {
    if (selectedAction) {
      const newParams: Record<string, string> = {};
      for (const param of selectedAction.params) {
        newParams[param] = data.actionParams?.[param] || '';
      }
      onChange({ actionParams: newParams });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.actionId]);

  return (
    <div className="node-form">
      <h3 className="form-title">⚡ Automated Step Configuration</h3>

      <div className="form-group">
        <label className="form-label">Title</label>
        <input
          type="text"
          className="form-input"
          value={data.title}
          onChange={(e) => onChange({ title: e.target.value, label: e.target.value })}
          placeholder="e.g., Send Welcome Email"
        />
      </div>

      <div className="form-group">
        <label className="form-label">Action</label>
        <select
          className="form-select"
          value={data.actionId}
          onChange={(e) => onChange({ actionId: e.target.value })}
        >
          <option value="">Select Action...</option>
          {automations.map((action) => (
            <option key={action.id} value={action.id}>
              {action.label}
            </option>
          ))}
        </select>
      </div>

      {selectedAction && (
        <div className="form-group">
          <label className="form-label">Action Parameters</label>
          <div className="action-params">
            {selectedAction.params.map((param) => (
              <div key={param} className="form-group">
                <label className="form-label form-label-small">{param}</label>
                <input
                  type="text"
                  className="form-input"
                  value={data.actionParams?.[param] || ''}
                  onChange={(e) =>
                    onChange({
                      actionParams: { ...data.actionParams, [param]: e.target.value },
                    })
                  }
                  placeholder={`Enter ${param}...`}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
