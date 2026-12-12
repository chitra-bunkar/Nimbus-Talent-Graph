import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Tiny data-fetching hook with loading / error / refetch.
 * Keeps the pages free of repetitive try/catch boilerplate.
 */
export function useApi(fetcher, deps = [], { skip = false } = {}) {
  const [state, setState] = useState({ data: null, loading: !skip, error: null });
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (skip) return;
    const controller = new AbortController();
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    Promise.resolve(fetcherRef.current({ signal: controller.signal }))
      .then((data) => alive && setState({ data, loading: false, error: null }))
      .catch((error) => {
        if (!alive || error.name === 'AbortError') return;
        setState({ data: null, loading: false, error });
      });
    return () => {
      alive = false;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce, skip]);

  const refetch = useCallback(() => setNonce((n) => n + 1), []);
  const setData = useCallback((updater) => setState((s) => ({ ...s, data: typeof updater === 'function' ? updater(s.data) : updater })), []);

  return { ...state, refetch, setData };
}
