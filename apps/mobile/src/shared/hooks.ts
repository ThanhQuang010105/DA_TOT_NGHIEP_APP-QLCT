import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { subscribeDataChanged } from './dataEvents';

export type LoadState<T> = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: T };

/**
 * Tải dữ liệu bất đồng bộ cho màn hình: đang tải / lỗi / có dữ liệu (REQ-UI-03).
 * Tự tải lại mỗi khi màn hình được focus (REQ-HOME-11) và khi `deps` đổi.
 */
export function useLoad<T>(loader: () => Promise<T>, deps: readonly unknown[] = []): { state: LoadState<T>; reload: () => void } {
  const [state, setState] = useState<LoadState<T>>({ status: 'loading' });
  const loaderRef = useRef(loader);
  loaderRef.current = loader;
  const alive = useRef(true);
  const seq = useRef(0);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const run = useCallback(async (silent: boolean) => {
    const my = ++seq.current;
    if (!silent) setState((s) => (s.status === 'ready' ? s : { status: 'loading' }));
    try {
      const data = await loaderRef.current();
      if (alive.current && my === seq.current) setState({ status: 'ready', data });
    } catch (e) {
      if (alive.current && my === seq.current) {
        console.warn('useLoad lỗi:', e);
        setState({ status: 'error', message: e instanceof Error ? e.message : String(e) });
      }
    }
  }, []);

  useEffect(() => subscribeDataChanged(() => void run(true)), [run]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const depKey = JSON.stringify(deps);
  useFocusEffect(
    useCallback(() => {
      void run(false);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [run, depKey]),
  );
  return { state, reload: () => void run(false) };
}
