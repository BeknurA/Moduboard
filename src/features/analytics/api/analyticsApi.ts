import type { HttpClient } from '@/shared/api/httpClient';
import type { AnalyticsSummary } from '../model/types';

export const analyticsApi = (http: HttpClient) => ({
  getSummary: () => http.get<AnalyticsSummary>('/analytics/summary'),
});
