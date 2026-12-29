import axios from 'axios';
import type {
  User,
  AuthResponse,
  Amaro,
  PaginatedResponse,
  Manufacturer,
  Location,
  StyleCategory,
  UserTastingHistory,
} from '../types/index';

// Same-origin /api in production (Vercel); set VITE_API_URL to point elsewhere.
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// The hosted demo has no accounts: the build sets VITE_READ_ONLY=true.
export const READ_ONLY = import.meta.env.VITE_READ_ONLY === 'true';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  signup: async (email: string, password: string, name: string): Promise<AuthResponse> => {
    const response = await api.post('/auth/signup', { email, password, name });
    return response.data;
  },

  login: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  getMe: async (): Promise<User> => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

// Amaros API
export const amarosAPI = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    style?: string;
    country?: string;
    manufacturer?: string;
  }): Promise<PaginatedResponse<Amaro>> => {
    const response = await api.get('/amaros', { params });
    return response.data;
  },

  getById: async (id: string): Promise<Amaro> => {
    const response = await api.get(`/amaros/${id}`);
    return response.data;
  },

  create: async (data: Partial<Amaro>): Promise<Amaro> => {
    const response = await api.post('/amaros', data);
    return response.data;
  },

  update: async (id: string, data: Partial<Amaro>): Promise<Amaro> => {
    const response = await api.put(`/amaros/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/amaros/${id}`);
  },
};

// Manufacturers API
export const manufacturersAPI = {
  getAll: async (): Promise<Manufacturer[]> => {
    const response = await api.get('/manufacturers');
    return response.data;
  },

  getById: async (id: string): Promise<Manufacturer> => {
    const response = await api.get(`/manufacturers/${id}`);
    return response.data;
  },
};

// Locations API
export const locationsAPI = {
  getAll: async (): Promise<Location[]> => {
    const response = await api.get('/locations');
    return response.data;
  },

  getById: async (id: string): Promise<Location> => {
    const response = await api.get(`/locations/${id}`);
    return response.data;
  },
};

// Style Categories API
export const styleCategoriesAPI = {
  getAll: async (): Promise<StyleCategory[]> => {
    const response = await api.get('/style-categories');
    return response.data;
  },

  getById: async (id: string): Promise<StyleCategory> => {
    const response = await api.get(`/style-categories/${id}`);
    return response.data;
  },
};

// User Tastings API
export const userTastingsAPI = {
  getMyTastings: async (): Promise<UserTastingHistory[]> => {
    const response = await api.get('/my-tastings');
    return response.data;
  },

  addTasting: async (amaroId: string, personalNotes?: string, rating?: number): Promise<UserTastingHistory> => {
    const response = await api.post('/my-tastings', {
      amaroId,
      personalNotes,
      rating,
    });
    return response.data;
  },

  updateTasting: async (id: string, personalNotes?: string, rating?: number): Promise<UserTastingHistory> => {
    const response = await api.put(`/my-tastings/${id}`, {
      personalNotes,
      rating,
    });
    return response.data;
  },

  removeTasting: async (id: string): Promise<void> => {
    await api.delete(`/my-tastings/${id}`);
  },

  checkTasted: async (amaroId: string): Promise<{ tasted: boolean; tasting?: UserTastingHistory }> => {
    const response = await api.get(`/my-tastings/check/${amaroId}`);
    return response.data;
  },
};

export default api;

// Recipes: anyone can submit; nothing is listed until it is approved with the review key.
export const recipesAPI = {
  list: async (amaroId?: string): Promise<import('../types/index').Recipe[]> =>
    (await api.get('/recipes', { params: amaroId ? { amaroId } : undefined })).data,
  submit: async (draft: import('../types/index').RecipeDraft): Promise<void> => {
    await api.post('/recipes', draft);
  },
  pending: async (key: string): Promise<import('../types/index').Recipe[]> =>
    (await api.get('/recipes/pending', { headers: { 'x-admin-key': key } })).data,
  review: async (id: string, decision: 'approve' | 'reject', key: string): Promise<void> => {
    await api.post(`/recipes/${id}/review`, { decision }, { headers: { 'x-admin-key': key } });
  },
};

// Proposed bottles: anyone can submit; a bottle joins the catalog only when approved with the review key.
export const bottleSubmissionsAPI = {
  submit: async (draft: import('../types/index').BottleDraft): Promise<void> => {
    await api.post('/bottle-submissions', draft);
  },
  pending: async (key: string): Promise<import('../types/index').BottleSubmission[]> =>
    (await api.get('/bottle-submissions/pending', { headers: { 'x-admin-key': key } })).data,
  review: async (id: string, decision: 'approve' | 'reject', key: string): Promise<void> => {
    await api.post(`/bottle-submissions/${id}/review`, { decision }, { headers: { 'x-admin-key': key } });
  },
};

// Tasting notes from visitors: listed on the bottle only when approved with the review key.
export const noteSubmissionsAPI = {
  submit: async (draft: import('../types/index').NoteDraft): Promise<void> => {
    await api.post('/note-submissions', draft);
  },
  pending: async (key: string): Promise<import('../types/index').NoteSubmission[]> =>
    (await api.get('/note-submissions/pending', { headers: { 'x-admin-key': key } })).data,
  review: async (id: string, decision: 'approve' | 'reject', key: string): Promise<void> => {
    await api.post(`/note-submissions/${id}/review`, { decision }, { headers: { 'x-admin-key': key } });
  },
};
