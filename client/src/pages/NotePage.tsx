import { useEffect, useState, type SyntheticEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import CardForm from '../cards/CardForm';
import { useCreateCard } from '../cards/useCards';
import Markdown from '../notes/Markdown';
import { useDeleteNote, useNote, useSaveNote, type Note } from '../notes/useNotes';
import Loader from '../components/Loader';

const SAVE_DELAY_MS = 800;

export default function NotePage() {
  const { noteId = '' } = useParams();
  const note = useNote(noteId);

  if (note.isPending) return <Loader label="Loading note" />;
  if (note.isError) return <p className="text-rust">{note.error.message}</p>;

  return <NoteEditor key={note.data.id} note={note.data} />;
}

function NoteEditor({ note }: { note: Note }) {
  const navigate = useNavigate();
  const saveNote = useSaveNote(note);
  const deleteNote = useDeleteNote();
  const createCard = useCreateCard();
  const [selection, setSelection] = useState('');
  const [cardDraft, setCardDraft] = useState<string | null>(null);
  const [cardAdded, setCardAdded] = useState(false);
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

  function readTextareaSelection(event: SyntheticEvent<HTMLTextAreaElement>) {
    const { value, selectionStart, selectionEnd } = event.currentTarget;
    setSelection(value.slice(selectionStart, selectionEnd).trim());
  }

  function readPreviewSelection() {
    setSelection(window.getSelection()?.toString().trim() ?? '');
  }

  function startCard() {
    setCardDraft(selection);
    setCardAdded(false);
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
          {cardAdded && (
            <span role="status" className="text-moss">
              Card added
            </span>
          )}
          <button
            type="button"
            onClick={startCard}
            disabled={!selection || cardDraft !== null}
            title={selection ? undefined : 'Select some text in the note first'}
            className="rounded-lg bg-blush-100 px-4 py-2 font-medium text-blush hover:bg-blush-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Make card from selection
          </button>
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

      {cardDraft !== null && (
        <div className="mt-6">
          <CardForm
            initialBack={cardDraft}
            submitLabel="Add card"
            saving={createCard.isPending}
            error={createCard.error?.message}
            onCancel={() => setCardDraft(null)}
            onSubmit={(card) =>
              createCard.mutate(
                { ...card, topicId: note.topicId, noteId: note.id },
                {
                  onSuccess: () => {
                    setCardDraft(null);
                    setCardAdded(true);
                  },
                },
              )
            }
          />
        </div>
      )}

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onSelect={readTextareaSelection}
          aria-label="Note content (Markdown)"
          placeholder={'Write in Markdown.\n\n```js\n// code blocks get highlighted\n```'}
          spellCheck
          className="min-h-[60vh] w-full resize-y rounded-xl border border-edge bg-surface p-6 font-mono text-base"
        />
        <div
          onMouseUp={readPreviewSelection}
          onKeyUp={readPreviewSelection}
          className="min-h-[60vh] rounded-xl border border-line bg-surface p-6"
        >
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
