import { DragEvent } from 'react';
import { DragNodeItem } from '../../types/workflow';

const DRAG_ITEMS: DragNodeItem[] = [
  { type: 'start', label: 'Start', icon: '🚀', description: 'Workflow entry point' },
  { type: 'task', label: 'Task', icon: '📋', description: 'Human task step' },
  { type: 'approval', label: 'Approval', icon: '✅', description: 'Approval gate' },
  { type: 'automatedStep', label: 'Automated', icon: '⚡', description: 'System action' },
  { type: 'end', label: 'End', icon: '🏁', description: 'Workflow completion' },
];

export default function Sidebar() {
  const onDragStart = (e: DragEvent, item: DragNodeItem) => {
    e.dataTransfer.setData('application/reactflow', JSON.stringify(item));
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>Node Palette</h2>
        <p className="sidebar-hint">Drag nodes onto the canvas</p>
      </div>
      <div className="sidebar-nodes">
        {DRAG_ITEMS.map((item) => (
          <div
            key={item.type}
            className={`sidebar-node sidebar-node-${item.type}`}
            draggable
            onDragStart={(e) => onDragStart(e, item)}
          >
            <span className="sidebar-node-icon">{item.icon}</span>
            <div className="sidebar-node-info">
              <span className="sidebar-node-label">{item.label}</span>
              <span className="sidebar-node-desc">{item.description}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="sidebar-footer">
        <div className="sidebar-legend">
          <h4>Quick Guide</h4>
          <ul>
            <li>🖱 Drag to connect nodes</li>
            <li>🔍 Scroll to zoom</li>
            <li>⌫ Backspace to delete</li>
            <li>⌘Z / ⌘⇧Z for Undo/Redo</li>
          </ul>
        </div>
      </div>
    </aside>
  );
}
