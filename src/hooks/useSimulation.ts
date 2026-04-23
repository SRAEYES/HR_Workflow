import { useState, useCallback } from 'react';
import { SerializedWorkflow, SimulationResult, ValidationError } from '../types/workflow';
import { simulateWorkflow, validateWorkflow } from '../api/workflowApi';

export function useSimulation() {
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [loading, setLoading] = useState(false);

  const validate = useCallback((workflow: SerializedWorkflow) => {
    const errors = validateWorkflow(workflow);
    setValidationErrors(errors);
    return errors;
  }, []);

  const simulate = useCallback(async (workflow: SerializedWorkflow) => {
    setLoading(true);
    try {
      const errors = validateWorkflow(workflow);
      setValidationErrors(errors);
      const res = await simulateWorkflow(workflow);
      setResult(res);
      return res;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearSimulation = useCallback(() => {
    setResult(null);
    setValidationErrors([]);
  }, []);

  return { result, validationErrors, loading, validate, simulate, clearSimulation };
}
