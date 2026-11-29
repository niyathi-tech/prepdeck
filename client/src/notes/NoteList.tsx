import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { useCreateNote, useNotes } from './useNotes';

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
      <form onSubmit={handleCreate} className="flex gap-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New note title, e.g. Event loop"
          aria-label="New note title"
          maxLength={120}
          className="min-w-0 flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none"
        />
        <button
          type="submit"
          disabled={createNote.isPending}
          className="rounded-md bg-gray-900 px-3 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
        >
          Add note
        </button>
      </form>
      {createNote.error && <p className="mt-1 text-sm text-red-600">{createNote.error.message}</p>}

      {notes.isPending && <p className="mt-4 text-sm text-gray-500">Loading notes…</p>}
      {notes.data?.length === 0 && (
        <p className="mt-4 text-sm text-gray-500">No notes in this topic yet.</p>
      )}

      {notes.data && notes.data.length > 0 && (
        <ul className="mt-4 divide-y divide-gray-200 rounded-md border border-gray-200 bg-white">
          {notes.data?.map((note) => (
            <li key={note.id}>
              <Link
                to={`/notes/${note.id}`}
                className="flex items-center justify-between px-4 py-3 hover:bg-gray-50"
              >
                <span className="font-medium">{note.title}</span>
                <span className="text-xs text-gray-500">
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
