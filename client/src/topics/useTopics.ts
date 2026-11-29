import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

export type Topic = {
  id: string;
  name: string;
  parentId: string | null;
  _count: { notes: number; cards: number };
};

const TOPICS_KEY = ['topics'];

export function useTopics() {
  return useQuery({
    queryKey: TOPICS_KEY,
    queryFn: async () => (await api<{ topics: Topic[] }>('/topics')).topics,
  });
}

function useTopicMutation<Vars, Result>(request: (vars: Vars) => Promise<Result>) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: request,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TOPICS_KEY }),
  });
}

export const useCreateTopic = () =>
  useTopicMutation((body: { name: string; parentId: string | null }) =>
    api<{ topic: Topic }>('/topics', { method: 'POST', body: JSON.stringify(body) }),
  );

export const useRenameTopic = () =>
  useTopicMutation(({ id, name }: { id: string; name: string }) =>
    api<{ topic: Topic }>(`/topics/${id}`, { method: 'PATCH', body: JSON.stringify({ name }) }),
  );

export const useDeleteTopic = () =>
  useTopicMutation((id: string) => api<void>(`/topics/${id}`, { method: 'DELETE' }));
