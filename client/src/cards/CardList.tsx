import { useId, useState } from 'react';
import EmptyState from '../components/EmptyState';
import { EyeIcon, EyeOffIcon, PencilIcon, TrashIcon } from '../components/icons';
import InlineMarkdown from '../notes/InlineMarkdown';
import Markdown from '../notes/Markdown';
import CardForm from './CardForm';
import { useCards, useCreateCard, useDeleteCard, useUpdateCard, type Card } from './useCards';
import Loader from '../components/Loader';

export default function CardList({ topicId }: { topicId: string }) {
  const cards = useCards(topicId);
  const createCard = useCreateCard();
  const [adding, setAdding] = useState(false);

  return (
    <section aria-labelledby="cards-heading">
      <div className="flex items-center justify-between">
        <h3 id="cards-heading" className="font-serif text-xl font-semibold">
          Cards
        </h3>
        {!adding && (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="rounded-lg px-3 py-2 text-ink-muted hover:bg-moss-50 hover:text-ink"
          >
            + Add card
          </button>
        )}
      </div>

      {adding && (
        <div className="mt-4">
          <CardForm
            submitLabel="Add card"
            saving={createCard.isPending}
            error={createCard.error?.message}
            onCancel={() => setAdding(false)}
            onSubmit={(content) =>
              createCard.mutate({ topicId, ...content }, { onSuccess: () => setAdding(false) })
            }
          />
        </div>
      )}

      {cards.isPending && <Loader compact label="Loading cards" />}

      {cards.data?.length === 0 && !adding && (
        <div className="mt-4">
          <EmptyState>No cards yet. Add one, or select text in a note to make one.</EmptyState>
        </div>
      )}

      {cards.data && cards.data.length > 0 && (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {cards.data.map((card) => (
            <CardItem key={card.id} card={card} />
          ))}
        </ul>
      )}
    </section>
  );
}

function CardItem({ card }: { card: Card }) {
  const [editing, setEditing] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const answerId = useId();
  const updateCard = useUpdateCard(card);
  const deleteCard = useDeleteCard(card);

  if (editing) {
    return (
      <li className="sm:col-span-2">
        <CardForm
          initialFront={card.front}
          initialBack={card.back}
          submitLabel="Save card"
          saving={updateCard.isPending}
          error={updateCard.error?.message}
          onCancel={() => setEditing(false)}
          onSubmit={(content) => updateCard.mutate(content, { onSuccess: () => setEditing(false) })}
        />
      </li>
    );
  }

  const question = card.front.length > 60 ? `${card.front.slice(0, 60)}…` : card.front;

  return (
    <li className="flex flex-col rounded-2xl border border-line bg-surface">
      <button
        type="button"
        onClick={() => setRevealed((open) => !open)}
        aria-expanded={revealed}
        aria-controls={answerId}
        className="flex items-start justify-between gap-3 rounded-2xl p-4 text-left break-words hover:bg-moss-50 sm:p-5"
      >
        <span className="min-w-0 font-medium leading-snug">
          <InlineMarkdown>{card.front}</InlineMarkdown>
        </span>
        <span className="mt-0.5 shrink-0 text-ink-muted">
          {revealed ? <EyeOffIcon /> : <EyeIcon />}
          <span className="sr-only">{revealed ? 'Hide answer' : 'Show answer'}</span>
        </span>
      </button>

      <div
        id={answerId}
        hidden={!revealed}
        className="border-t border-line px-4 py-4 break-words sm:px-5"
      >
        {revealed && <Markdown>{card.back}</Markdown>}
      </div>

      <div className="mt-auto flex justify-end gap-1 px-3 pb-3">
        <button
          type="button"
          onClick={() => setEditing(true)}
          aria-label={`Edit card: ${question}`}
          title="Edit"
          className="grid h-10 w-10 place-items-center rounded-lg text-ink-muted hover:bg-moss-50 hover:text-ink"
        >
          <PencilIcon className="h-[18px] w-[18px]" />
        </button>
        <button
          type="button"
          disabled={deleteCard.isPending}
          onClick={() => window.confirm('Delete this card?') && deleteCard.mutate()}
          aria-label={`Delete card: ${question}`}
          title="Delete"
          className="grid h-10 w-10 place-items-center rounded-lg text-ink-muted hover:bg-blush-50 hover:text-rust disabled:opacity-50"
        >
          <TrashIcon className="h-[18px] w-[18px]" />
        </button>
      </div>
    </li>
  );
}
