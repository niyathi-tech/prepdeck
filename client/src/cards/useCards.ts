import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

export type Card = {
  id: string;
  topicId: string;
  noteId: string | null;
  front: string;
  back: string;
  dueAt: string;
};

type CardContent = { front: string; back: string };

export function useCards(topicId: string) {
  return useQuery({
    queryKey: ['cards', topicId],
    queryFn: async () => (await api<{ cards: Card[] }>(`/cards?topicId=${topicId}`)).cards,
  });
}

function useInvalidateCards() {
  const queryClient = useQueryClient();

  return (topicId: string) => {
    queryClient.invalidateQueries({ queryKey: ['cards', topicId] });
    queryClient.invalidateQueries({ queryKey: ['topics'] });
    queryClient.invalidateQueries({ queryKey: ['review'] });
  };
}

export function useCreateCard() {
  const invalidate = useInvalidateCards();

  return useMutation({
    mutationFn: (body: CardContent & { topicId: string; noteId?: string }) =>
      api<{ card: Card }>('/cards', { method: 'POST', body: JSON.stringify(body) }),
    onSuccess: ({ card }) => invalidate(card.topicId),
  });
}

export function useUpdateCard(card: Card) {
  const invalidate = useInvalidateCards();

  return useMutation({
    mutationFn: (changes: CardContent) =>
      api<void>(`/cards/${card.id}`, { method: 'PATCH', body: JSON.stringify(changes) }),
    onSuccess: () => invalidate(card.topicId),
  });
}

export function useDeleteCard(card: Card) {
  const invalidate = useInvalidateCards();

  return useMutation({
    mutationFn: () => api<void>(`/cards/${card.id}`, { method: 'DELETE' }),
    onSuccess: () => invalidate(card.topicId),
  });
}
