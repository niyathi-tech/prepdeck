import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { buildTree, topicPath } from '../topics/buildTree';
import TopicNameForm from '../topics/TopicNameForm';
import TopicTree from '../topics/TopicTree';
import { useCreateTopic, useDeleteTopic, useTopics, type Topic } from '../topics/useTopics';

export default function TopicsPage() {
  const { topicId } = useParams();
  const navigate = useNavigate();
  const topics = useTopics();
  const createTopic = useCreateTopic();
  const deleteTopic = useDeleteTopic();
  const [addingRoot, setAddingRoot] = useState(false);

  if (topics.isPending) return <p className="text-gray-500">Loading topics…</p>;
  if (topics.isError) return <p className="text-red-600">{topics.error.message}</p>;

  const tree = buildTree(topics.data);
  const selected = topics.data.find((topic) => topic.id === topicId);

  function handleDelete(topic: Topic) {
    const confirmed = window.confirm(
      `Delete "${topic.name}"? Its subtopics, notes and cards will be deleted too.`,
    );
    if (confirmed) deleteTopic.mutate(topic.id, { onSuccess: () => navigate('/topics') });
  }

  return (
    <div className="grid gap-8 md:grid-cols-[16rem_1fr]">
      <aside>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Topics</h2>
          <button
            type="button"
            onClick={() => setAddingRoot(true)}
            className="text-sm text-gray-600 hover:text-gray-900"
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
            <p className="text-sm text-gray-500">
              No topics yet. Start with something like JavaScript.
            </p>
          )
        )}
      </aside>

      <section>
        {selected ? (
          <TopicDetails
            topic={selected}
            path={topicPath(topics.data, selected.id)}
            deleting={deleteTopic.isPending}
            onDelete={() => handleDelete(selected)}
          />
        ) : (
          <p className="text-gray-500">Pick a topic on the left, or create a new one.</p>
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
      {parents.length > 0 && <p className="text-sm text-gray-500">{parents.join(' / ')}</p>}
      <h1 className="text-2xl font-bold">{topic.name}</h1>
      <p className="mt-1 text-sm text-gray-600">
        {topic._count.notes} notes · {topic._count.cards} cards
      </p>

      <div className="mt-8 rounded-md border border-dashed border-gray-300 p-6 text-gray-500">
        Notes for this topic are coming next.
      </div>

      <button
        type="button"
        onClick={onDelete}
        disabled={deleting}
        className="mt-8 text-sm text-red-600 hover:text-red-800 disabled:opacity-50"
      >
        Delete topic
      </button>
    </div>
  );
}
