import { useId, useState, type FormEvent } from 'react';

type Props = {
  initialFront?: string;
  initialBack?: string;
  submitLabel: string;
  saving?: boolean;
  error?: string;
  onSubmit: (card: { front: string; back: string }) => void;
  onCancel: () => void;
};

const fieldClass =
  'mt-1 w-full resize-y rounded-lg border border-edge bg-surface px-4 py-2.5 text-base';

export default function CardForm({
  initialFront = '',
  initialBack = '',
  submitLabel,
  saving,
  error,
  onSubmit,
  onCancel,
}: Props) {
  const id = useId();
  const [front, setFront] = useState(initialFront);
  const [back, setBack] = useState(initialBack);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onSubmit({ front: front.trim(), back: back.trim() });
  }

  return (
    <form
      onSubmit={handleSubmit}
      onKeyDown={(e) => e.key === 'Escape' && onCancel()}
      className="space-y-4 rounded-xl border border-line bg-surface p-5"
    >
      <label htmlFor={`${id}-front`} className="block font-medium">
        Question
        <textarea
          id={`${id}-front`}
          autoFocus
          rows={2}
          required
          value={front}
          onChange={(e) => setFront(e.target.value)}
          placeholder="What is a closure?"
          className={fieldClass}
        />
      </label>

      <label htmlFor={`${id}-back`} className="block font-medium">
        Answer <span className="font-normal text-ink-muted">(Markdown works)</span>
        <textarea
          id={`${id}-back`}
          rows={4}
          required
          value={back}
          onChange={(e) => setBack(e.target.value)}
          className={`${fieldClass} font-mono text-sm`}
        />
      </label>

      {error && (
        <p role="alert" className="text-rust">
          {error}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-moss px-5 py-2.5 font-medium text-white hover:bg-moss-dark disabled:opacity-50"
        >
          {submitLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg px-5 py-2.5 text-ink-muted hover:bg-moss-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
