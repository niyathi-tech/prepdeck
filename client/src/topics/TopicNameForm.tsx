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
    <form onSubmit={handleSubmit} className="my-2">
      <div className="flex gap-2">
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && onCancel()}
          placeholder={placeholder}
          aria-label={placeholder}
          maxLength={80}
          className="min-w-0 flex-1 rounded-lg border border-edge bg-surface px-3 py-2 text-base"
        />
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-moss px-3 py-2 text-sm text-white disabled:opacity-50"
        >
          Save
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg px-3 py-2 text-sm text-ink-muted hover:bg-moss-50"
        >
          Cancel
        </button>
      </div>
      {error && <p className="mt-1 text-sm text-rust">{error}</p>}
    </form>
  );
}
