import { createHttpClient } from '@/shared/api/httpClient';
import type { TokenStorage } from '@/shared/api/tokenStorage';
import type { Services } from '@/shared/lib/store';

export function createServices(options: {
  baseUrl: string;
  tokenStorage: TokenStorage;
  onSessionExpired: () => void;
}): Services {
  const { baseUrl, tokenStorage, onSessionExpired } = options;
  return {
    tokenStorage,
    http: createHttpClient({
      baseUrl,
      getToken: tokenStorage.get,
      onUnauthorized: () => {
        tokenStorage.clear();
        onSessionExpired();
      },
    }),
  };
}
