import { useState, useCallback, useRef } from 'react';
import { Node, Edge } from '@xyflow/react';

interface HistoryEntry {
  nodes: Node[];
  edges: Edge[];
}

const MAX_HISTORY = 50;

export function useUndoRedo() {
  const [past, setPast] = useState<HistoryEntry[]>([]);
  const [future, setFuture] = useState<HistoryEntry[]>([]);
  const isUndoRedo = useRef(false);

  const takeSnapshot = useCallback((nodes: Node[], edges: Edge[]) => {
    if (isUndoRedo.current) {
      isUndoRedo.current = false;
      return;
    }
    setPast((prev) => {
      const newPast = [...prev, { nodes: structuredClone(nodes), edges: structuredClone(edges) }];
      if (newPast.length > MAX_HISTORY) newPast.shift();
      return newPast;
    });
    setFuture([]);
  }, []);

  const undo = useCallback(
    (currentNodes: Node[], currentEdges: Edge[]) => {
      if (past.length === 0) return null;
      const prev = past[past.length - 1];
      isUndoRedo.current = true;
      setPast((p) => p.slice(0, -1));
      setFuture((f) => [...f, { nodes: structuredClone(currentNodes), edges: structuredClone(currentEdges) }]);
      return prev;
    },
    [past]
  );

  const redo = useCallback(
    (currentNodes: Node[], currentEdges: Edge[]) => {
      if (future.length === 0) return null;
      const next = future[future.length - 1];
      isUndoRedo.current = true;
      setFuture((f) => f.slice(0, -1));
      setPast((p) => [...p, { nodes: structuredClone(currentNodes), edges: structuredClone(currentEdges) }]);
      return next;
    },
    [future]
  );

  return {
    takeSnapshot,
    undo,
    redo,
    canUndo: past.length > 0,
    canRedo: future.length > 0,
  };
}
