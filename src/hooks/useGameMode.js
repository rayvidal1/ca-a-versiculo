import { useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_VERSE_HUNT_MODE_ID, getVerseHuntModeConfig } from '../constants/verseHuntModes.js';

const KEY = 'cacapalavra_mode';
export function useGameMode() {
  const [mode, setMode] = useState(DEFAULT_VERSE_HUNT_MODE_ID);
  const [ready, setReady] = useState(false);
  const changed = useRef(false);
  const writes = useRef(Promise.resolve());
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(KEY).then((value) => {
      if (active && !changed.current) setMode(getVerseHuntModeConfig(value).id);
    }).catch(() => {}).finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);
  function selectMode(value) {
    const id = getVerseHuntModeConfig(value).id;
    changed.current = true;
    setMode(id);
    writes.current = writes.current.then(() => AsyncStorage.setItem(KEY, id)).catch(() => {});
  }
  return [mode, selectMode, ready];
}
