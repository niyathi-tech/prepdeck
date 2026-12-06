import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import CardList from '../cards/CardList';
import EmptyState from '../components/EmptyState';
import NoteList from '../notes/NoteList';
import { buildTree, topicPath } from '../topics/buildTree';
import TopicNameForm from '../topics/TopicNameForm';
import TopicTree from '../topics/TopicTree';
import { useCreateTopic, useDeleteTopic, useTopics, type Topic } from '../topics/useTopics';
import Loader from '../components/Loader';
import { usePageTitle } from '../lib/usePageTitle';

export default function TopicsPage() {
  const { topicId } = useParams();
  const navigate = useNavigate();
  const topics = useTopics();
  usePageTitle(topics.data?.find((t) => t.id === topicId)?.name ?? 'Topics');
  const createTopic = useCreateTopic();
  const deleteTopic = useDeleteTopic();
  const [addingRoot, setAddingRoot] = useState(false);

  // The sidebar scrolls on its own, so start each topic at the top of the page
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [topicId]);

  if (topics.isPending) return <Loader label="Loading topics" />;
  if (topics.isError) return <p className="text-rust">{topics.error.message}</p>;

  const tree = buildTree(topics.data);
  const selected = topics.data.find((topic) => topic.id === topicId);

  function handleDelete(topic: Topic) {
    const confirmed = window.confirm(
      `Delete "${topic.name}"? Its subtopics, notes and cards will be deleted too.`,
    );
    if (confirmed) deleteTopic.mutate(topic.id, { onSuccess: () => navigate('/topics') });
  }

  return (
    <div className="grid grid-cols-1 gap-12 md:grid-cols-[18rem_minmax(0,1fr)]">
      <aside
        className={`md:sticky md:top-6 md:-mx-1 md:max-h-[calc(100dvh-3rem)] md:self-start md:overflow-y-auto md:px-1 ${selected ? 'max-md:hidden' : ''}`}
      >
        <div className="mb-4 flex items-center justify-between">
          <h1 className="font-sans text-lg font-semibold tracking-normal">Topics</h1>
          <button
            type="button"
            onClick={() => setAddingRoot(true)}
            className="text-base text-ink-muted hover:text-ink"
          >
            + New topic
          </button>
        </div>

        {addingRoot && (
          <TopicNameForm
            placeholder="e.g. JavaScript"
            saving={createTopic.isPending}
            error={createTopic.error?.message}
            onCancel={() => setAddingRoot(false)}
            onSave={(name) =>
              createTopic.mutate(
                { name, parentId: null },
                {
                  onSuccess: ({ topic }) => {
                    setAddingRoot(false);
                    navigate(`/topics/${topic.id}`);
                  },
                },
              )
            }
          />
        )}

        {tree.length > 0 ? (
          <TopicTree nodes={tree} />
        ) : (
          !addingRoot && (
            <p className="text-base text-ink-muted">
              No topics yet. Start with something like JavaScript.
            </p>
          )
        )}
      </aside>

      <section className={selected ? '' : 'max-md:hidden'}>
        {selected ? (
          <TopicDetails
            topic={selected}
            path={topicPath(topics.data, selected.id)}
            deleting={deleteTopic.isPending}
            onDelete={() => handleDelete(selected)}
          />
        ) : (
          <EmptyState>Pick a topic on the left, or create a new one.</EmptyState>
        )}
      </section>
    </div>
  );
}

function TopicDetails({
  topic,
  path,
  deleting,
  onDelete,
}: {
  topic: Topic;
  path: string[];
  deleting: boolean;
  onDelete: () => void;
}) {
  const parents = path.slice(0, -1);

  return (
    <div>
      <Link to="/topics" className="mb-4 inline-block text-ink-muted hover:text-ink md:hidden">
        ← All topics
      </Link>
      {parents.length > 0 && <p className="text-base text-ink-muted">{parents.join(' / ')}</p>}
      <h2 className="font-serif text-2xl font-semibold break-words sm:text-3xl">{topic.name}</h2>
      <p className="mt-1 text-base text-ink-muted">
        {plural(topic._count.notes, 'note')}, {plural(topic._count.cards, 'card')}
      </p>

      <section aria-labelledby="notes-heading" className="mt-10">
        <h3 id="notes-heading" className="mb-4 font-serif text-xl font-semibold">
          Notes
        </h3>
        <NoteList topicId={topic.id} />
      </section>

      <div className="mt-12">
        <CardList topicId={topic.id} />
      </div>

      <button
        type="button"
        onClick={onDelete}
        disabled={deleting}
        className="mt-12 text-base text-rust hover:text-rust-dark disabled:opacity-50"
      >
        Delete topic
      </button>
    </div>
  );
}

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}
