import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

export type NoteSummary = { id: string; title: string; updatedAt: string };

export type Note = NoteSummary & { topicId: string; contentMd: string };

export function useNotes(topicId: string) {
  return useQuery({
    queryKey: ['notes', topicId],
    queryFn: async () => (await api<{ notes: NoteSummary[] }>(`/notes?topicId=${topicId}`)).notes,
  });
}

export function useNote(id: string) {
  return useQuery({
    queryKey: ['note', id],
    queryFn: async () => (await api<{ note: Note }>(`/notes/${id}`)).note,
  });
}

export function useCreateNote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: { topicId: string; title: string }) =>
      api<{ note: Note }>('/notes', { method: 'POST', body: JSON.stringify(body) }),
    onSuccess: ({ note }) => {
      queryClient.invalidateQueries({ queryKey: ['notes', note.topicId] });
      queryClient.invalidateQueries({ queryKey: ['topics'] });
    },
  });
}

export function useSaveNote(note: Note) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (changes: { title: string; contentMd: string }) =>
      api<void>(`/notes/${note.id}`, { method: 'PATCH', body: JSON.stringify(changes) }),
    onSuccess: (_result, changes) => {
      queryClient.setQueryData(['note', note.id], { ...note, ...changes });
      queryClient.invalidateQueries({ queryKey: ['notes', note.topicId] });
    },
  });
}

export function useDeleteNote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (note: Note) => api<void>(`/notes/${note.id}`, { method: 'DELETE' }),
    onSuccess: (_result, note) => {
      queryClient.removeQueries({ queryKey: ['note', note.id] });
      queryClient.invalidateQueries({ queryKey: ['notes', note.topicId] });
      queryClient.invalidateQueries({ queryKey: ['topics'] });
    },
  });
}
