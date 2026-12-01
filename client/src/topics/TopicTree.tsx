import { useState, type ReactNode } from 'react';
import { NavLink } from 'react-router';
import { PencilIcon, PlusIcon } from '../components/icons';
import type { TopicNode } from './buildTree';
import TopicNameForm from './TopicNameForm';
import { useCreateTopic, useRenameTopic } from './useTopics';

export default function TopicTree({ nodes }: { nodes: TopicNode[] }) {
  return (
    <ul className="space-y-1">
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
        <div className="group relative flex items-start gap-2">
          <NavLink
            to={`/topics/${node.id}`}
            className={({ isActive }) =>
              `min-w-0 flex-1 rounded-lg px-3 py-2 break-words ${
                isActive ? 'bg-blush-100 font-medium text-blush' : 'hover:bg-moss-50'
              }`
            }
          >
            {node.name}
          </NavLink>
          {/* Floats over the name on desktop, so it only covers text while you hover */}
          <div className="flex shrink-0 gap-1 transition-opacity md:absolute md:top-0.5 md:right-0.5 md:rounded-lg md:bg-surface md:pointer-events-none md:opacity-0 md:shadow-sm md:group-focus-within:pointer-events-auto md:group-focus-within:opacity-100 md:group-hover:pointer-events-auto md:group-hover:opacity-100">
            <IconButton
              label={`Add a subtopic to ${node.name}`}
              onClick={() => setEditing('add-child')}
            >
              <PlusIcon />
            </IconButton>
            <IconButton label={`Rename ${node.name}`} onClick={() => setEditing('rename')}>
              <PencilIcon className="h-[18px] w-[18px]" />
            </IconButton>
          </div>
        </div>
      )}

      {showChildren && (
        <div className="ml-4 border-l border-line pl-3">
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
      className="grid h-9 w-9 place-items-center rounded-lg text-ink-muted hover:bg-moss-100 hover:text-ink"
    >
      {children}
    </button>
  );
}
