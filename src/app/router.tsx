import { createBrowserRouter, Navigate, type RouteObject } from 'react-router';
import type { FeatureModule } from '@/shared/contracts/featureModule';
import { AppLayout } from './layout/AppLayout';
import { NotFound } from './layout/NotFound';
import { RouteError } from './layout/RouteError';

/** Turns the routes declared by features into a router. Each page becomes a separate chunk. */
export function createRoutes(features: FeatureModule[]): RouteObject[] {
  const featureRoutes = features.flatMap((feature) => feature.routes ?? []);
  const home = [...featureRoutes].sort((a, b) => (a.navOrder ?? Infinity) - (b.navOrder ?? Infinity))[0];

  return [
    {
      path: '/',
      element: <AppLayout features={features} />,
      HydrateFallback: () => null,
      children: [
        ...(home ? [{ index: true, element: <Navigate to={`/${home.path}`} replace /> }] : []),
        ...featureRoutes.map((route) => ({
          path: route.path,
          lazy: async () => ({ Component: (await route.load()).default }),
          // A crash in one page leaves the shell and the other pages working.
          errorElement: <RouteError title={route.title} />,
        })),
        { path: '*', element: <NotFound /> },
      ],
    },
  ];
}

export const createAppRouter = (features: FeatureModule[]) => createBrowserRouter(createRoutes(features));
