import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, ApiError } from '../lib/api';

export type User = {
  id: string;
  name: string;
  email: string;
  isDemo: boolean;
};

type UserResponse = { user: User };

const ME_KEY = ['me'];

export function useMe() {
  return useQuery({
    queryKey: ME_KEY,
    queryFn: async () => {
      try {
        const { user } = await api<UserResponse>('/auth/me');
        return user;
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) return null;
        throw err;
      }
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}

function useAuthAction<Body>(path: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: Body) =>
      api<UserResponse>(path, { method: 'POST', body: JSON.stringify(body) }),
    onSuccess: ({ user }) => queryClient.setQueryData(ME_KEY, user),
  });
}

export const useLogin = () => useAuthAction<{ email: string; password: string }>('/auth/login');

export const useRegister = () =>
  useAuthAction<{ name: string; email: string; password: string }>('/auth/register');

export const useDemoLogin = () => useAuthAction<void>('/auth/demo');

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => api<void>('/auth/logout', { method: 'POST' }),
    onSuccess: () => {
      // clear() would detach the screens still on show, so they'd never see the logout
      queryClient.setQueryData(ME_KEY, null);
      queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== ME_KEY[0] });
    },
  });
}
