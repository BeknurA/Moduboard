import { render, screen } from '@testing-library/react';
import { ESLint } from 'eslint';
import { createMemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { App } from '@/app/App';
import { features } from '@/app/registry';
import { createRoutes } from '@/app/router';
import { restoreSession } from '@/features/auth';
import { createTestStore } from './helpers';

const eslint = new ESLint();
const violations = async (filePath: string, code: string) => {
  const [result] = await eslint.lintText(code, { filePath });
  return result!.messages.filter((message) => message.ruleId === 'no-restricted-imports').length;
};

describe('layer boundaries', () => {
  it.each([
    ['feature -> other feature', 'src/features/tasks/model/x.ts', "import '@/features/analytics';"],
    ['feature -> other feature, relative', 'src/features/tasks/model/x.ts', "import '../../analytics/index';"],
    ['feature -> app', 'src/features/tasks/model/x.ts', "import '@/app/store';"],
    ['feature -> mock API', 'src/features/tasks/model/x.ts', "import '@/mocks/db';"],
    ['shared -> feature', 'src/shared/lib/x.ts', "import '@/features/tasks';"],
    ['app -> inside of a feature', 'src/app/x.ts', "import '@/features/tasks/model/tasksSlice';"],
  ])('forbids %s', async (_name, file, code) => {
    expect(await violations(file, code)).toBe(1);
  });

  it.each([
    ['feature -> shared', 'src/features/tasks/model/x.ts', "import '@/shared/contracts/events';"],
    ['feature -> its own files', 'src/features/tasks/model/x.ts', "import '../api/tasksApi';"],
    ['app -> public index of a feature', 'src/app/x.ts', "import '@/features/tasks';"],
  ])('allows %s', async (_name, file, code) => {
    expect(await violations(file, code)).toBe(0);
  });
});

describe('independence of features', () => {
  const removable = features.filter((feature) => feature.id !== 'auth');

  it.each(removable.map((feature) => [feature.id]))('the application runs without "%s"', async (removedId) => {
    const installed = features.filter((feature) => feature.id !== removedId);
    const { store } = createTestStore({ features: installed });
    void store.dispatch(restoreSession());
    const router = createMemoryRouter(createRoutes(installed));
    render(<App store={store} router={router} />);

    const heading = removedId === 'analytics' ? 'Tasks' : 'Dashboard';
    expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
  });
});
