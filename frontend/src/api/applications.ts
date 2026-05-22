import apiClient from '@/api/client';
import type {
  Application,
  ApplicationListItem,
  PaginatedResponse,
  ApplicationFilters,
  CreateApplicationPayload,
  UpdateApplicationPayload,
  DecisionPayload,
} from '@/types';

export const applicationsApi = {
  list: async (filters?: ApplicationFilters): Promise<PaginatedResponse<ApplicationListItem>> => {
    const params = new URLSearchParams();
    if (filters?.status) params.set('status', filters.status);
    if (filters?.search) params.set('search', filters.search);
    if (filters?.ordering) params.set('ordering', filters.ordering);
    if (filters?.page) params.set('page', String(filters.page));
    if (filters?.page_size) params.set('page_size', String(filters.page_size));
    const response = await apiClient.get<PaginatedResponse<ApplicationListItem>>(
      `/applications/?${params.toString()}`
    );
    return response.data;
  },

  get: async (id: string): Promise<Application> => {
    const response = await apiClient.get<Application>(`/applications/${id}`);
    return response.data;
  },

  create: async (payload: CreateApplicationPayload): Promise<Application> => {
    const response = await apiClient.post<Application>('/applications/', payload);
    return response.data;
  },

  update: async (id: string, payload: UpdateApplicationPayload): Promise<Application> => {
    const response = await apiClient.patch<Application>(`/applications/${id}`, payload);
    return response.data;
  },

  submit: async (id: string): Promise<Application> => {
    const response = await apiClient.post<Application>(`/applications/${id}/submit`);
    return response.data;
  },

  startReview: async (id: string): Promise<Application> => {
    const response = await apiClient.post<Application>(`/applications/${id}/start-review`);
    return response.data;
  },

  makeDecision: async (id: string, payload: DecisionPayload): Promise<Application> => {
    const response = await apiClient.post<Application>(`/applications/${id}/decision`, payload);
    return response.data;
  },

  resubmit: async (id: string): Promise<Application> => {
    const response = await apiClient.post<Application>(`/applications/${id}/resubmit`);
    return response.data;
  },
};
