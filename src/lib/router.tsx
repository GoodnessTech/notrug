import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';

type Route = { name: 'home' | 'report' | 'simulator'; params?: Record<string, string> };

interface RouterContextValue {
  route: Route;
  navigate: (name: Route['name'], params?: Record<string, string>) => void;
}

const RouterContext = createContext<RouterContextValue | undefined>(undefined);

function parseHash(): Route {
  const hash = window.location.hash.replace(/^#\/?/, '');
  const [name, ...rest] = hash.split('/');
  const params: Record<string, string> = {};
  if (name === 'report' && rest[0]) params.address = decodeURIComponent(rest[0]);
  if (name === 'simulator' || name === 'report' || name === 'home') {
    return { name: name as Route['name'], params };
  }
  return { name: 'home' };
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<Route>(() => parseHash());

  useEffect(() => {
    const onHash = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = useCallback((name: Route['name'], params?: Record<string, string>) => {
    let hash = `#/${name}`;
    if (name === 'report' && params?.address) {
      hash = `#/report/${encodeURIComponent(params.address)}`;
    }
    window.location.hash = hash;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <RouterContext.Provider value={{ route, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter must be used within RouterProvider');
  return ctx;
}
