import { delay, http, HttpResponse, type DefaultBodyType, type HttpResponseResolver } from 'msw';
import type { Db } from './db';
import { getMockMode, setMockMode } from './mode';

const TOKEN = 'mock-session-token';
const problem = (status: number, message: string) => HttpResponse.json({ message }, { status });

/** REST API of the mock backend. It answers real fetch requests, so the client code is unaware of it. */
export function createHandlers(db: Db, latencyMs: number) {
  const url = (path: string) => `*/api${path}`;

  /** Adds latency, the simulated outage and the token check to a protected endpoint. */
  const secured =
    <Params extends Record<string, string>>(resolve: HttpResponseResolver<Params, DefaultBodyType>) =>
    async (info: Parameters<HttpResponseResolver<Params, DefaultBodyType>>[0]) => {
      const mode = getMockMode();
      await delay(mode === 'slow' ? 3000 : latencyMs);
      if (mode === 'failing') return problem(503, 'The service is temporarily unavailable.');
      if (mode === 'expired' || info.request.headers.get('Authorization') !== `Bearer ${TOKEN}`) {
        return problem(401, 'Sign in to continue.');
      }
      return resolve(info);
    };

  return [
    http.post(url('/auth/login'), async ({ request }) => {
      await delay(latencyMs);
      const { email, password } = (await request.json()) as { email: string; password: string };
      if (email !== db.user.email || password !== db.password) return problem(401, 'Wrong email or password.');
      if (getMockMode() === 'expired') setMockMode('normal');
      return HttpResponse.json({ token: TOKEN, user: db.user });
    }),
    http.get(url('/me'), secured(() => HttpResponse.json(db.user))),
    http.patch(
      url('/me'),
      secured(async ({ request }) => {
        Object.assign(db.user, await request.json());
        return HttpResponse.json(db.user);
      }),
    ),

    http.get(url('/projects'), secured(() => HttpResponse.json(db.projects))),
    http.get(url('/tasks'), secured(() => HttpResponse.json(db.tasks))),
    http.post(
      url('/tasks'),
      secured(async ({ request }) => {
        const body = (await request.json()) as Parameters<Db['createTask']>[0];
        if (!body.title?.trim()) return problem(422, 'A task needs a title.');
        return HttpResponse.json(db.createTask(body), { status: 201 });
      }),
    ),
    http.patch(
      url('/tasks/:id'),
      secured<{ id: string }>(async ({ params, request }) => {
        const task = db.tasks.find((item) => item.id === params.id);
        if (!task) return problem(404, 'This task no longer exists.');
        const { status } = (await request.json()) as { status: typeof task.status };
        return HttpResponse.json(db.changeStatus(task, status));
      }),
    ),
    http.delete(
      url('/tasks/:id'),
      secured<{ id: string }>(({ params }) => {
        db.tasks = db.tasks.filter((item) => item.id !== params.id);
        return new HttpResponse(null, { status: 204 });
      }),
    ),

    http.get(url('/analytics/summary'), secured(() => HttpResponse.json(db.summary()))),
    http.get(url('/notifications'), secured(() => HttpResponse.json(db.notifications))),
    http.get(url('/settings'), secured(() => HttpResponse.json(db.settings))),
    http.put(
      url('/settings'),
      secured(async ({ request }) => {
        Object.assign(db.settings, await request.json());
        return HttpResponse.json(db.settings);
      }),
    ),
  ];
}
