import { KeyValuePair } from '../../types/workflow';

interface Props {
  pairs: KeyValuePair[];
  onChange: (pairs: KeyValuePair[]) => void;
  label?: string;
}

export default function KeyValueEditor({ pairs, onChange, label = 'Custom Fields' }: Props) {
  const handleAdd = () => {
    onChange([...pairs, { key: '', value: '' }]);
  };

  const handleRemove = (index: number) => {
    onChange(pairs.filter((_, i) => i !== index));
  };

  const handleChange = (index: number, field: 'key' | 'value', val: string) => {
    const updated = pairs.map((p, i) => (i === index ? { ...p, [field]: val } : p));
    onChange(updated);
  };

  return (
    <div className="kv-editor">
      <label className="form-label">{label}</label>
      {pairs.map((pair, i) => (
        <div key={i} className="kv-row">
          <input
            type="text"
            placeholder="Key"
            value={pair.key}
            onChange={(e) => handleChange(i, 'key', e.target.value)}
            className="form-input kv-input"
          />
          <input
            type="text"
            placeholder="Value"
            value={pair.value}
            onChange={(e) => handleChange(i, 'value', e.target.value)}
            className="form-input kv-input"
          />
          <button type="button" className="kv-remove-btn" onClick={() => handleRemove(i)} title="Remove">
            ✕
          </button>
        </div>
      ))}
      <button type="button" className="kv-add-btn" onClick={handleAdd}>
        + Add Field
      </button>
    </div>
  );
}
