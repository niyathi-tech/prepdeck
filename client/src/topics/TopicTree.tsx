import { useState, type ReactNode } from 'react';
import { NavLink } from 'react-router';
import type { TopicNode } from './buildTree';
import TopicNameForm from './TopicNameForm';
import { useCreateTopic, useRenameTopic } from './useTopics';

export default function TopicTree({ nodes }: { nodes: TopicNode[] }) {
  return (
    <ul className="space-y-0.5">
      {nodes.map((node) => (
        <TopicItem key={node.id} node={node} />
      ))}
    </ul>
  );
}

function TopicItem({ node }: { node: TopicNode }) {
  const [editing, setEditing] = useState<'rename' | 'add-child' | null>(null);
  const createTopic = useCreateTopic();
  const renameTopic = useRenameTopic();

  const stopEditing = () => setEditing(null);
  const showChildren = node.children.length > 0 || editing === 'add-child';

  return (
    <li>
      {editing === 'rename' ? (
        <TopicNameForm
          initialName={node.name}
          placeholder="Topic name"
          saving={renameTopic.isPending}
          error={renameTopic.error?.message}
          onCancel={stopEditing}
          onSave={(name) => renameTopic.mutate({ id: node.id, name }, { onSuccess: stopEditing })}
        />
      ) : (
        <div className="group flex items-center gap-1">
          <NavLink
            to={`/topics/${node.id}`}
            className={({ isActive }) =>
              `flex-1 truncate rounded px-2 py-1 text-sm ${
                isActive ? 'bg-gray-900 text-white' : 'hover:bg-gray-100'
              }`
            }
          >
            {node.name}
          </NavLink>
          <div className="hidden gap-0.5 group-focus-within:flex group-hover:flex">
            <IconButton
              label={`Add a subtopic to ${node.name}`}
              onClick={() => setEditing('add-child')}
            >
              +
            </IconButton>
            <IconButton label={`Rename ${node.name}`} onClick={() => setEditing('rename')}>
              ✎
            </IconButton>
          </div>
        </div>
      )}

      {showChildren && (
        <div className="ml-3 border-l border-gray-200 pl-2">
          {editing === 'add-child' && (
            <TopicNameForm
              placeholder="Subtopic name"
              saving={createTopic.isPending}
              error={createTopic.error?.message}
              onCancel={stopEditing}
              onSave={(name) =>
                createTopic.mutate({ name, parentId: node.id }, { onSuccess: stopEditing })
              }
            />
          )}
          <TopicTree nodes={node.children} />
        </div>
      )}
    </li>
  );
}

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="h-6 w-6 rounded text-sm text-gray-500 hover:bg-gray-200 hover:text-gray-900"
    >
      {children}
    </button>
  );
}
