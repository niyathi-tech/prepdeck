import { useEffect, useState, type SyntheticEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import CardForm from '../cards/CardForm';
import { PencilIcon } from '../components/icons';
import { useCreateCard } from '../cards/useCards';
import Markdown from '../notes/Markdown';
import { useDeleteNote, useNote, useSaveNote, type Note } from '../notes/useNotes';
import Loader from '../components/Loader';
import { usePageTitle } from '../lib/usePageTitle';

const SAVE_DELAY_MS = 800;

export default function NotePage() {
  const { noteId = '' } = useParams();
  const note = useNote(noteId);
  usePageTitle(note.data?.title ?? 'Note');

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
  const [editing, setEditing] = useState(!note.contentMd.trim());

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

  useEffect(() => {
    if (editing) return;

    function handleKey(event: KeyboardEvent) {
      const typing = event.target instanceof HTMLElement && event.target.closest('input, textarea');
      if (event.key === 'e' && !typing && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        setEditing(true);
      }
    }

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [editing]);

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

  const cardForm = cardDraft !== null && (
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
  );

  const makeCardButton = (
    <button
      type="button"
      onClick={startCard}
      className={`rounded-lg bg-blush-100 px-4 py-2 font-medium text-blush hover:bg-blush-50 ${selection && cardDraft === null ? '' : 'invisible max-md:hidden'}`}
    >
      Make card from selection
    </button>
  );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 text-base">
        <Link to={`/topics/${note.topicId}`} className="text-ink-muted hover:text-ink">
          ← Back to topic
        </Link>
        <div className="flex flex-wrap items-center gap-4">
          {cardAdded && (
            <span role="status" className="text-moss">
              Card added
            </span>
          )}
          {makeCardButton}
          <span role="status" className={saveNote.isError ? 'text-rust' : 'text-ink-muted'}>
            {editing || status !== 'Saved' ? status : ''}
          </span>
          {editing ? (
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-lg bg-moss px-4 py-2 font-medium text-white hover:bg-moss-dark"
            >
              Done
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setEditing(true)}
                aria-keyshortcuts="e"
                className="flex items-center gap-2 rounded-lg border border-edge px-4 py-2 font-medium hover:bg-moss-50"
              >
                <PencilIcon className="h-[18px] w-[18px]" />
                Edit
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleteNote.isPending}
                className="text-rust hover:text-rust-dark disabled:opacity-50"
              >
                Delete
              </button>
            </>
          )}
        </div>
      </div>

      {editing ? (
        <>
          <h1 className="sr-only">Editing: {title}</h1>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            aria-label="Note title"
            maxLength={120}
            className="mt-6 w-full bg-transparent py-1 font-serif text-3xl leading-[1.3] font-semibold sm:text-4xl"
          />
          {cardForm}
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <textarea
              autoFocus
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onSelect={readTextareaSelection}
              aria-label="Note content (Markdown)"
              placeholder={'Write in Markdown.\n\n```js\n// code blocks get highlighted\n```'}
              spellCheck
              className="min-h-[60vh] w-full resize-y rounded-xl border border-edge bg-surface p-4 font-mono text-base sm:p-6"
            />
            <div
              onMouseUp={readPreviewSelection}
              onKeyUp={readPreviewSelection}
              className="min-h-[60vh] rounded-xl border border-line bg-surface p-6 max-md:hidden"
            >
              {content.trim() ? (
                <Markdown>{content}</Markdown>
              ) : (
                <p className="text-base text-ink-muted">Preview shows up here.</p>
              )}
            </div>
          </div>
        </>
      ) : (
        <article
          onMouseUp={readPreviewSelection}
          onKeyUp={readPreviewSelection}
          className="mx-auto mt-8 max-w-[70ch] break-words md:mt-10"
        >
          <h1 className="text-3xl sm:text-4xl">{title}</h1>
          {cardForm}
          <div className="mt-8">
            <Markdown size="lg">{content}</Markdown>
          </div>
        </article>
      )}
    </div>
  );
}
