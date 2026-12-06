import { byName } from '../lib/byName';
import type { Topic } from './useTopics';

export type TopicNode = Topic & { children: TopicNode[] };

export function buildTree(topics: Topic[]): TopicNode[] {
  const sorted = [...topics].sort((a, b) => byName(a.name, b.name));
  const nodes = new Map(
    sorted.map((topic) => [topic.id, { ...topic, children: [] as TopicNode[] }]),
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

// Topic ids in sidebar order, starting at the main topic that `id` belongs to
export function topicsInReadingOrder(topics: Topic[], id: string): string[] {
  const byId = new Map(topics.map((topic) => [topic.id, topic]));
  let root = byId.get(id);
  for (let i = 0; root?.parentId && i < topics.length; i++) root = byId.get(root.parentId);

  const rootNode = buildTree(topics).find((node) => node.id === root?.id);
  const order: string[] = [];
  const walk = (node: TopicNode) => {
    order.push(node.id);
    node.children.forEach(walk);
  };
  if (rootNode) walk(rootNode);
  return order;
}
