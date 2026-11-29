type TopicLink = { id: string; parentId: string | null };

// Moving a topic under one of its own descendants would detach that branch from the tree
export function wouldCreateCycle(topics: TopicLink[], topicId: string, newParentId: string) {
  const parentOf = new Map(topics.map((topic) => [topic.id, topic.parentId]));
  const seen = new Set<string>();

  let current: string | null = newParentId;
  while (current) {
    if (current === topicId || seen.has(current)) return true;
    seen.add(current);
    current = parentOf.get(current) ?? null;
  }

  return false;
}
