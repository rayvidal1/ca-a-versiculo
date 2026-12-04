import { useEffect, useRef, useState } from 'react';
import * as SecureStore from 'expo-secure-store';

const KEY = 'cacapalavra_versesPlayed';
export function useVersesPlayed() {
  const [count, setCount] = useState(0);
  const [ready, setReady] = useState(false);
  const countRef = useRef(0);
  const initialization = useRef(null);
  const writes = useRef(Promise.resolve());
  const active = useRef(true);
  function initialize() {
    if (!initialization.current) {
      initialization.current = SecureStore.getItemAsync(KEY).then((value) => {
        const parsed = Number(value);
        countRef.current = Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : 0;
        if (active.current) setCount(countRef.current);
      });
      initialization.current.catch(() => {
        // A failed read must never be followed by an overwrite from zero.
        initialization.current = null;
      });
    }
    return initialization.current;
  }
  useEffect(() => {
    active.current = true;
    initialize().catch(() => {}).finally(() => { if (active.current) setReady(true); });
    return () => { active.current = false; };
  }, []);
  function increment() {
    const operation = writes.current.catch(() => {}).then(async () => {
      await initialize();
      countRef.current += 1;
      if (active.current) { setCount(countRef.current); setReady(true); }
      await SecureStore.setItemAsync(KEY, String(countRef.current));
    });
    writes.current = operation;
    return operation.catch(() => {});
  }
  return [count, increment, ready];
}
