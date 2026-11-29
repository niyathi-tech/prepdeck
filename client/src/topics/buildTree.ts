import type { Topic } from './useTopics';

export type TopicNode = Topic & { children: TopicNode[] };

export function buildTree(topics: Topic[]): TopicNode[] {
  const nodes = new Map(
    topics.map((topic) => [topic.id, { ...topic, children: [] as TopicNode[] }]),
  );
  const roots: TopicNode[] = [];

  for (const node of nodes.values()) {
    const parent = node.parentId ? nodes.get(node.parentId) : undefined;
    if (parent) parent.children.push(node);
    else roots.push(node);
  }

  return roots;
}

// ["JavaScript", "Closures", "Gotchas"] for the Gotchas topic
export function topicPath(topics: Topic[], id: string): string[] {
  const byId = new Map(topics.map((topic) => [topic.id, topic]));
  const names: string[] = [];

  let current = byId.get(id);
  while (current && names.length < topics.length) {
    names.unshift(current.name);
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }

  return names;
}
