import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import Markdown from '../notes/Markdown';
import { useDeleteNote, useNote, useSaveNote, type Note } from '../notes/useNotes';

const SAVE_DELAY_MS = 800;

export default function NotePage() {
  const { noteId = '' } = useParams();
  const note = useNote(noteId);

  if (note.isPending) return <p className="text-gray-500">Loading note…</p>;
  if (note.isError) return <p className="text-red-600">{note.error.message}</p>;

  return <NoteEditor key={note.data.id} note={note.data} />;
}

function NoteEditor({ note }: { note: Note }) {
  const navigate = useNavigate();
  const saveNote = useSaveNote(note);
  const deleteNote = useDeleteNote();
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.contentMd);

  const { mutate: save } = saveNote;
  const isDirty = title.trim() !== note.title || content !== note.contentMd;

  useEffect(() => {
    if (!isDirty || !title.trim()) return;
    const timer = setTimeout(
      () => save({ title: title.trim(), contentMd: content }),
      SAVE_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [title, content, isDirty, save]);

  function handleDelete() {
    if (!window.confirm(`Delete "${note.title}"?`)) return;
    deleteNote.mutate(note, { onSuccess: () => navigate(`/topics/${note.topicId}`) });
  }

  let status = 'Saved';
  if (saveNote.isPending) status = 'Saving…';
  else if (saveNote.isError) status = "Couldn't save. Will retry when you type.";
  else if (isDirty) status = 'Unsaved changes';

  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <Link to={`/topics/${note.topicId}`} className="text-gray-600 hover:text-gray-900">
          ← Back to topic
        </Link>
        <div className="flex items-center gap-4">
          <span className={saveNote.isError ? 'text-red-600' : 'text-gray-500'}>{status}</span>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleteNote.isPending}
            className="text-red-600 hover:text-red-800 disabled:opacity-50"
          >
            Delete
          </button>
        </div>
      </div>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        aria-label="Note title"
        maxLength={120}
        className="mt-4 w-full bg-transparent text-2xl font-bold focus:outline-none"
      />

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          aria-label="Note content (Markdown)"
          placeholder={'Write in Markdown.\n\n```js\n// code blocks get highlighted\n```'}
          spellCheck
          className="min-h-[60vh] w-full resize-y rounded-md border border-gray-300 p-4 font-mono text-sm focus:border-gray-900 focus:outline-none"
        />
        <div className="min-h-[60vh] rounded-md border border-gray-200 bg-white p-4">
          {content.trim() ? (
            <Markdown>{content}</Markdown>
          ) : (
            <p className="text-sm text-gray-400">Preview shows up here.</p>
          )}
        </div>
      </div>
    </div>
  );
}
