import type { HttpClient } from '@/shared/api/httpClient';
import type { Settings } from '../model/types';

export const settingsApi = (http: HttpClient) => ({
  get: () => http.get<Settings>('/settings'),
  save: (settings: Settings) => http.put<Settings>('/settings', settings),
});
