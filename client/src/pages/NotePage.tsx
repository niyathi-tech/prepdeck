import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import Markdown from '../notes/Markdown';
import { useDeleteNote, useNote, useSaveNote, type Note } from '../notes/useNotes';

const SAVE_DELAY_MS = 800;

export default function NotePage() {
  const { noteId = '' } = useParams();
  const note = useNote(noteId);

  if (note.isPending) return <p className="text-ink-muted">Loading note…</p>;
  if (note.isError) return <p className="text-rust">{note.error.message}</p>;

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
      <div className="flex items-center justify-between text-base">
        <Link to={`/topics/${note.topicId}`} className="text-ink-muted hover:text-ink">
          ← Back to topic
        </Link>
        <div className="flex items-center gap-6">
          <span role="status" className={saveNote.isError ? 'text-rust' : 'text-ink-muted'}>
            {status}
          </span>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleteNote.isPending}
            className="text-rust hover:text-rust-dark disabled:opacity-50"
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
        className="mt-6 w-full bg-transparent font-serif text-4xl font-semibold"
      />

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          aria-label="Note content (Markdown)"
          placeholder={'Write in Markdown.\n\n```js\n// code blocks get highlighted\n```'}
          spellCheck
          className="min-h-[60vh] w-full resize-y rounded-xl border border-edge bg-surface p-6 font-mono text-base"
        />
        <div className="min-h-[60vh] rounded-xl border border-line bg-surface p-6">
          {content.trim() ? (
            <Markdown>{content}</Markdown>
          ) : (
            <p className="text-base text-ink-muted">Preview shows up here.</p>
          )}
        </div>
      </div>
    </div>
  );
}
