import { useMutation, useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

export type Rating = 'again' | 'hard' | 'good' | 'easy';

export type QueueCard = {
  id: string;
  front: string;
  back: string;
  topicName: string;
  // null once a card has been answered "again" in this session
  nextIntervals: Record<Rating, number> | null;
};

type Queue = { dueCount: number; cards: QueueCard[] };

const fetchQueue = () => api<Queue>('/review/queue');

export function useDueCount() {
  return useQuery({
    queryKey: ['review', 'count'],
    queryFn: fetchQueue,
    select: (queue) => queue.dueCount,
    staleTime: 60 * 1000,
  });
}

export function useReviewSession() {
  return useQuery({
    queryKey: ['review', 'session'],
    queryFn: fetchQueue,
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: false,
  });
}

export function useRateCard() {
  return useMutation({
    mutationFn: ({ cardId, rating }: { cardId: string; rating: Rating }) =>
      api(`/review/${cardId}`, { method: 'POST', body: JSON.stringify({ rating }) }),
  });
}

export function formatInterval(days: number) {
  if (days === 0) return '10 min';
  if (days === 1) return '1 day';
  if (days < 30) return `${days} days`;
  if (days < 365) return `${Math.round(days / 30)} mo`;
  return `${(days / 365).toFixed(1)} yr`;
}
