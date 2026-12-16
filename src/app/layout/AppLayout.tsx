import { NavLink, Outlet } from 'react-router';
import type { FeatureModule } from '@/shared/contracts/featureModule';
import { formatToday } from '@/shared/lib/dates';
import { Logo } from '@/shared/ui/Logo';
import { MockApiSwitch } from './MockApiSwitch';
import { WidgetBoundary } from './WidgetBoundary';
import styles from './layout.module.css';

const useMocks = import.meta.env.VITE_USE_MOCKS !== 'false';

/** The shell: navigation and slots are built from the registered features. */
export function AppLayout({ features }: { features: FeatureModule[] }) {
  const navigation = features
    .flatMap((feature) => feature.routes ?? [])
    .filter((route) => route.navOrder !== undefined)
    .sort((a, b) => a.navOrder! - b.navOrder!);

  return (
    <div className={styles.shell}>
      <div className={styles.side}>
        <div className={styles.brand}>
          <Logo />
        </div>
        <nav aria-label="Main">
          {navigation.map(({ path, title, icon: Icon }) => (
            <NavLink key={path} to={`/${path}`}>
              {Icon && <Icon size={19} aria-hidden="true" />}
              {title}
            </NavLink>
          ))}
        </nav>
        {useMocks && <MockApiSwitch />}
      </div>
      <div>
        <header className={styles.header}>
          <time>{formatToday()}</time>
          <div className={styles.headerSlots}>
            {features.map(
              ({ id, slots }) =>
                slots?.header && (
                  <WidgetBoundary key={id}>
                    <slots.header />
                  </WidgetBoundary>
                ),
            )}
          </div>
        </header>
        <main className={styles.main}>
          <Outlet />
        </main>
      </div>
      {features.map(
        ({ id, slots }) =>
          slots?.overlay && (
            <WidgetBoundary key={id}>
              <slots.overlay />
            </WidgetBoundary>
          ),
      )}
    </div>
  );
}
