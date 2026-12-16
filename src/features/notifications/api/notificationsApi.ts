import type { HttpClient } from '@/shared/api/httpClient';
import type { Notification } from '../model/types';

export const notificationsApi = (http: HttpClient) => ({
  list: () => http.get<Notification[]>('/notifications'),
});
