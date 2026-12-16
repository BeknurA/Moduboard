export type MockMode = 'normal' | 'slow' | 'failing' | 'expired';

let mode: MockMode = 'normal';

/* Kept in memory, so a reload always brings the mock API back to normal. */
export const getMockMode = (): MockMode => mode;
export const setMockMode = (next: MockMode): void => {
  mode = next;
};
