import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { applicationsApi } from '@/api/applications';
import type {
  ApplicationFilters,
  CreateApplicationPayload,
  UpdateApplicationPayload,
  DecisionPayload,
} from '@/types';

export const QUERY_KEYS = {
  applications: (filters?: ApplicationFilters) => ['applications', filters] as const,
  application: (id: string) => ['application', id] as const,
};

export function useApplications(filters?: ApplicationFilters) {
  return useQuery({
    queryKey: QUERY_KEYS.applications(filters),
    queryFn: () => applicationsApi.list(filters),
    staleTime: 30_000,
  });
}

export function useApplication(id: string) {
  return useQuery({
    queryKey: QUERY_KEYS.application(id),
    queryFn: () => applicationsApi.get(id),
    enabled: !!id,
  });
}

export function useCreateApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateApplicationPayload) => applicationsApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
    },
  });
}

export function useUpdateApplication(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateApplicationPayload) => applicationsApi.update(id, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(QUERY_KEYS.application(id), data);
      queryClient.invalidateQueries({ queryKey: ['applications'] });
    },
  });
}

export function useSubmitApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => applicationsApi.submit(id),
    onSuccess: (data) => {
      queryClient.setQueryData(QUERY_KEYS.application(data.id), data);
      queryClient.invalidateQueries({ queryKey: ['applications'] });
    },
  });
}

export function useStartReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => applicationsApi.startReview(id),
    onSuccess: (data) => {
      queryClient.setQueryData(QUERY_KEYS.application(data.id), data);
      queryClient.invalidateQueries({ queryKey: ['applications'] });
    },
  });
}

export function useMakeDecision() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: DecisionPayload }) =>
      applicationsApi.makeDecision(id, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(QUERY_KEYS.application(data.id), data);
      queryClient.invalidateQueries({ queryKey: ['applications'] });
    },
  });
}

export function useResubmitApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => applicationsApi.resubmit(id),
    onSuccess: (data) => {
      queryClient.setQueryData(QUERY_KEYS.application(data.id), data);
      queryClient.invalidateQueries({ queryKey: ['applications'] });
    },
  });
}
