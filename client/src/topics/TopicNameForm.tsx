import { useState, type FormEvent } from 'react';

type Props = {
  initialName?: string;
  placeholder: string;
  error?: string;
  saving?: boolean;
  onSave: (name: string) => void;
  onCancel: () => void;
};

export default function TopicNameForm({
  initialName = '',
  placeholder,
  error,
  saving,
  onSave,
  onCancel,
}: Props) {
  const [name, setName] = useState(initialName);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed) onSave(trimmed);
  }

  return (
    <form onSubmit={handleSubmit} className="my-1">
      <div className="flex gap-1">
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && onCancel()}
          placeholder={placeholder}
          aria-label={placeholder}
          maxLength={80}
          className="min-w-0 flex-1 rounded border border-gray-300 px-2 py-1 text-sm focus:border-gray-900 focus:outline-none"
        />
        <button
          type="submit"
          disabled={saving}
          className="rounded bg-gray-900 px-2 py-1 text-xs text-white disabled:opacity-50"
        >
          Save
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded px-2 py-1 text-xs text-gray-600 hover:bg-gray-100"
        >
          Cancel
        </button>
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </form>
  );
}
