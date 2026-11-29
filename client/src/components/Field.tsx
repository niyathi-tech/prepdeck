import type { InputHTMLAttributes } from 'react';

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string };

export default function Field({ label, ...inputProps }: FieldProps) {
  return (
    <label className="block">
      <span className="text-base font-medium text-ink">{label}</span>
      <input
        {...inputProps}
        className="mt-1 w-full rounded-lg border border-edge bg-surface px-4 py-2.5"
      />
    </label>
  );
}
