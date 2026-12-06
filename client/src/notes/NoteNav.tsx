import { Link } from 'react-router';
import { topicsInReadingOrder } from '../topics/buildTree';
import { useTopics } from '../topics/useTopics';
import { useAllNotes, type Note, type NoteSummary } from './useNotes';

// Previous / next note, following the sidebar order within the same main topic
export default function NoteNav({ note }: { note: Note }) {
  const topics = useTopics();
  const notes = useAllNotes();
  if (!topics.data || !notes.data) return null;

  const order = topicsInReadingOrder(topics.data, note.topicId);
  const position = new Map(order.map((id, index) => [id, index]));
  const sequence = notes.data
    .filter((n) => position.has(n.topicId))
    .sort((a, b) => position.get(a.topicId)! - position.get(b.topicId)!);

  const index = sequence.findIndex((n) => n.id === note.id);
  const previous = sequence[index - 1];
  const next = sequence[index + 1];
  if (index === -1 || (!previous && !next)) return null;

  // Only mention the topic when the link leaves the current one
  const topicOf = (n: NoteSummary) =>
    n.topicId === note.topicId ? undefined : topics.data.find((t) => t.id === n.topicId)?.name;

  return (
    <nav aria-label="Previous and next notes" className="mt-16 grid gap-3 sm:grid-cols-2">
      {previous && <NoteLink note={previous} label="Previous" topic={topicOf(previous)} />}
      {next && (
        <NoteLink
          note={next}
          label="Next"
          topic={topicOf(next)}
          className="sm:col-start-2 sm:text-right"
        />
      )}
    </nav>
  );
}

function NoteLink({
  note,
  label,
  topic,
  className = '',
}: {
  note: NoteSummary;
  label: 'Previous' | 'Next';
  topic?: string;
  className?: string;
}) {
  return (
    <Link
      to={`/notes/${note.id}`}
      className={`block rounded-xl border border-line bg-surface p-4 break-words hover:bg-moss-50 ${className}`}
    >
      <span className="block text-sm text-ink-muted">
        {label === 'Previous' ? `← ${label}` : `${label} →`}
      </span>
      <span className="mt-1 block font-medium">{note.title}</span>
      {topic && topic !== note.title && (
        <span className="mt-1 block text-sm text-ink-muted">in {topic}</span>
      )}
    </Link>
  );
}
