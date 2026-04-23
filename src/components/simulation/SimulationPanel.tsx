import { SimulationResult, ValidationError } from '../../types/workflow';

interface Props {
  result: SimulationResult | null;
  validationErrors: ValidationError[];
  loading: boolean;
  onSimulate: () => void;
  onExport: () => void;
  onImport: () => void;
  onClear: () => void;
}

export default function SimulationPanel({
  result,
  validationErrors,
  loading,
  onSimulate,
  onExport,
  onImport,
  onClear,
}: Props) {
  return (
    <div className="simulation-panel">
      <div className="sim-header">
        <h2>🧪 Workflow Sandbox</h2>
        <div className="sim-actions">
          <button className="btn btn-primary" onClick={onSimulate} disabled={loading}>
            {loading ? (
              <><span className="spinner" /> Simulating...</>
            ) : (
              '▶ Run Simulation'
            )}
          </button>
          <button className="btn btn-secondary" onClick={onExport} title="Export workflow as JSON">
            📤 Export
          </button>
          <label className="btn btn-secondary" title="Import workflow from JSON">
            📥 Import
            <input
              type="file"
              accept=".json"
              style={{ display: 'none' }}
              onChange={(e) => {
                if (e.target.files?.[0]) {
                  onImport();
                }
                e.target.value = '';
              }}
            />
          </label>
          {result && (
            <button className="btn btn-ghost" onClick={onClear}>
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Validation Errors */}
      {validationErrors.length > 0 && (
        <div className="sim-validation">
          <h4>Validation Results</h4>
          {validationErrors.map((err, i) => (
            <div key={i} className={`validation-item ${err.severity}`}>
              <span className="validation-icon">
                {err.severity === 'error' ? '❌' : '⚠️'}
              </span>
              <span>{err.message}</span>
            </div>
          ))}
        </div>
      )}

      {/* Simulation Results */}
      {result && (
        <div className="sim-results">
          <div className={`sim-status ${result.success ? 'success' : 'failed'}`}>
            <span className="sim-status-icon">{result.success ? '✅' : '❌'}</span>
            <span>
              {result.success ? 'Simulation Completed Successfully' : 'Simulation Failed'}
            </span>
            {result.success && (
              <span className="sim-duration">
                Total: {(result.totalDuration / 1000).toFixed(1)}s
              </span>
            )}
          </div>

          {result.errors.length > 0 && (
            <div className="sim-errors">
              {result.errors.map((err, i) => (
                <div key={i} className="sim-error-item">❌ {err}</div>
              ))}
            </div>
          )}

          {result.warnings.length > 0 && (
            <div className="sim-warnings">
              {result.warnings.map((w, i) => (
                <div key={i} className="sim-warning-item">⚠️ {w}</div>
              ))}
            </div>
          )}

          {result.steps.length > 0 && (
            <div className="sim-timeline">
              <h4>Execution Timeline</h4>
              {result.steps.map((step, i) => (
                <div key={i} className={`timeline-step ${step.status}`}>
                  <div className="timeline-connector">
                    <div className="timeline-dot" />
                    {i < result.steps.length - 1 && <div className="timeline-line" />}
                  </div>
                  <div className="timeline-content">
                    <div className="timeline-header">
                      <span className={`timeline-badge ${step.nodeType}`}>
                        {getNodeIcon(step.nodeType)}
                      </span>
                      <span className="timeline-label">{step.label}</span>
                      <span className="timeline-time">{step.duration}ms</span>
                    </div>
                    <div className="timeline-message">{step.message}</div>
                    <div className={`timeline-status ${step.status}`}>
                      {getStatusLabel(step.status)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!result && validationErrors.length === 0 && (
        <div className="sim-empty">
          <div className="sim-empty-icon">🔬</div>
          <p>Design your workflow and click <strong>Run Simulation</strong> to test it</p>
          <p className="sim-empty-hint">
            The simulator will validate your workflow structure and execute each step in order
          </p>
        </div>
      )}
    </div>
  );
}

function getNodeIcon(type: string): string {
  const icons: Record<string, string> = {
    start: '🚀',
    task: '📋',
    approval: '✅',
    automatedStep: '⚡',
    end: '🏁',
  };
  return icons[type] || '📦';
}

function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    success: '✓ Passed',
    warning: '⚠ Warning',
    error: '✗ Failed',
    pending: '… Pending',
  };
  return labels[status] || status;
}
