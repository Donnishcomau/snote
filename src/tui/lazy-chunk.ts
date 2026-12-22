// #819: on-demand chunk loader for lazy TUI screens. Keeps each screen off the start graph until first opened;
// its arrival re-renders the host in a sync commit via useSyncExternalStore, so keys are live on the first frame.
import React, { useEffect, useRef } from 'react';
import { useHoldInput } from './read-gate';

export interface LazyState<T> {
  mod: T | null;
  failed: boolean;
}

export interface LazySlot<T> {
  read: () => LazyState<T>;
  load: () => Promise<T | null>;
  subscribe: (listener: () => void) => () => void;
}

export interface UseLazyOptions {
  confirm?: boolean;
  onError?: () => void;
  onCancel?: () => void;
}

const IDLE: LazyState<null> = { mod: null, failed: false };
const FAILED: LazyState<null> = { mod: null, failed: true };
const noopSubscribe = (): (() => void) => () => {};

export function lazySlot<T>(importer: () => Promise<T>): LazySlot<T> {
  let state: LazyState<T> = IDLE;
  let pending: Promise<T | null> | null = null;
  const load = (): Promise<T | null> => {
    if (state.mod !== null) return Promise.resolve(state.mod);
    if (pending === null) {
      state = IDLE;
      let p: Promise<T>;
      try {
        p = importer();
      } catch {
        state = FAILED;
        return Promise.resolve(null);
      }
      pending = p.then(
        (loaded) => {
          pending = null;
          state = { mod: loaded, failed: false };
          return loaded;
        },
        () => {
          pending = null;
          state = FAILED;
          return null;
        },
      );
    }
    return pending;
  };
  const subscribe = (listener: () => void): (() => void) => {
    let live = true;
    if (state.mod === null) {
      void load().then(() => {
        if (live) listener();
      });
    }
    return () => {
      live = false;
      if (state === FAILED && pending === null) state = IDLE;
    };
  };
  return { read: () => state, load, subscribe };
}

export function useLazyChunk<T>(
  slot: LazySlot<T>,
  active: boolean,
  opts?: UseLazyOptions,
): LazyState<T> {
  const state = React.useSyncExternalStore(
    active ? slot.subscribe : noopSubscribe,
    () => (active ? slot.read() : IDLE),
  );
  const loading = active && state.mod === null && !state.failed;
  const errHandler = useRef(opts?.onError);
  errHandler.current = opts?.onError;
  useHoldInput(loading, {
    confirm: opts?.confirm,
    drop: state.mod === null,
    onCancel: opts?.onCancel,
  });
  useEffect(() => {
    if (active && state.failed) errHandler.current?.();
  }, [active, state.failed]);
  return state;
}
