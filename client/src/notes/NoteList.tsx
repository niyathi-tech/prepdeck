import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import EmptyState from '../components/EmptyState';
import { useCreateNote, useNotes } from './useNotes';
import Loader from '../components/Loader';

export default function NoteList({ topicId }: { topicId: string }) {
  const notes = useNotes(topicId);
  const createNote = useCreateNote();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');

  function handleCreate(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;

    createNote.mutate(
      { topicId, title: title.trim() },
      { onSuccess: ({ note }) => navigate(`/notes/${note.id}`) },
    );
  }

  return (
    <div>
      <form onSubmit={handleCreate} className="flex gap-3">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New note, e.g. Event loop"
          aria-label="New note title"
          maxLength={120}
          className="min-w-0 flex-1 rounded-lg border border-edge bg-surface px-4 py-2.5 text-base"
        />
        <button
          type="submit"
          disabled={createNote.isPending}
          className="rounded-lg bg-moss px-4 py-2.5 text-base font-medium text-white hover:bg-moss-dark disabled:opacity-50"
        >
          Add note
        </button>
      </form>
      {createNote.error && <p className="mt-1 text-base text-rust">{createNote.error.message}</p>}

      {notes.isPending && <Loader compact label="Loading notes" />}
      {notes.data?.length === 0 && (
        <div className="mt-6">
          <EmptyState>No notes here yet. Add your first one above.</EmptyState>
        </div>
      )}

      {notes.data && notes.data.length > 0 && (
        <ul className="mt-6 divide-y divide-line rounded-xl border border-line bg-surface">
          {notes.data?.map((note) => (
            <li key={note.id}>
              <Link
                to={`/notes/${note.id}`}
                className="flex items-center justify-between gap-4 px-4 py-4 hover:bg-moss-50 sm:px-5"
              >
                <span className="min-w-0 font-medium break-words">{note.title}</span>
                <span className="shrink-0 text-sm text-ink-muted">
                  {new Date(note.updatedAt).toLocaleDateString()}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
