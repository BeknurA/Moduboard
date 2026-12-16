export interface TokenStorage {
  get(): string | null;
  set(token: string): void;
  clear(): void;
}

const KEY = 'moduboard.token';

/** sessionStorage: the session survives a reload and ends with the browser tab. */
export const browserTokenStorage: TokenStorage = {
  get: () => sessionStorage.getItem(KEY),
  set: (token) => sessionStorage.setItem(KEY, token),
  clear: () => sessionStorage.removeItem(KEY),
};

export function createMemoryTokenStorage(initial: string | null = null): TokenStorage {
  let token = initial;
  return {
    get: () => token,
    set: (next) => {
      token = next;
    },
    clear: () => {
      token = null;
    },
  };
}
