import type { HttpClient } from '@/shared/api/httpClient';
import type { Credentials, User } from '../model/types';

export const authApi = (http: HttpClient) => ({
  signIn: (credentials: Credentials) => http.post<{ token: string; user: User }>('/auth/login', credentials),
  getProfile: () => http.get<User>('/me'),
  updateProfile: (changes: Pick<User, 'name' | 'position'>) => http.patch<User>('/me', changes),
});
