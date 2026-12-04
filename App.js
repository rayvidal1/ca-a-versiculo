import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as ExpoSplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { BackHandler, SafeAreaView, StyleSheet, View } from 'react-native';

import {
  TUTORIAL_ROUNDS,
  getVerseHuntModeConfig,
} from './src/constants/verseHuntModes.js';
import { useBackgroundMusic } from './src/hooks/useBackgroundMusic.js';
import { initVerseHistory } from './src/services/verseSource.js';
import { useGameMode } from './src/hooks/useGameMode.js';
import { useVersesPlayed } from './src/hooks/useVersesPlayed.js';
import IntroSplashScreen from './src/screens/IntroSplashScreen.js';
import SettingsScreen from './src/screens/SettingsScreen.js';
import VerseHuntScreen from './src/screens/VerseHuntScreen.js';
import { palette } from './src/theme/palette.js';

ExpoSplashScreen.setOptions({ fade: false, duration: 0 });
ExpoSplashScreen.preventAutoHideAsync().catch(() => {});

export default function App() {
  useBackgroundMusic();
  useEffect(() => { initVerseHistory(); }, []);
  const [screen, setScreen] = useState('splash');
  const [selectedModeId, setSelectedModeId, modeReady] = useGameMode();
  const [versesCount, incrementVersesCount, countReady] = useVersesPlayed();
  const [introFinished, setIntroFinished] = useState(false);
  const [introReady, setIntroReady] = useState(false);
  useEffect(() => {
    if (introFinished && modeReady && countReady) setScreen('game');
  }, [introFinished, modeReady, countReady]);
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (screen === 'settings') setScreen('game');
      return true;
    });
    return () => subscription.remove();
  }, [screen]);
  const nativeSplashHiddenRef = useRef(false);
  const selectedMode = useMemo(
    () => getVerseHuntModeConfig(selectedModeId),
    [selectedModeId]
  );
  const handleIntroLayout = useCallback(() => {
    if (nativeSplashHiddenRef.current) return;
    nativeSplashHiddenRef.current = true;
    ExpoSplashScreen.hide();
    setIntroReady(true);
  }, []);
  const handleIntroFinish = useCallback(() => {
    setIntroFinished(true);
  }, []);

  return (
    <SafeAreaView style={[styles.safeArea, screen === 'splash' && styles.splash]}>
      <StatusBar style={screen === 'splash' ? 'dark' : 'light'} />
      {screen === 'splash' ? (
        <IntroSplashScreen ready={introReady} onLayout={handleIntroLayout} onFinish={handleIntroFinish} />
      ) : (
        <>
          <View style={[styles.game, screen === 'settings' && styles.hidden]}>
            <VerseHuntScreen
              modeId={selectedModeId}
              isTutorial={versesCount < TUTORIAL_ROUNDS}
              tutorialRound={Math.min(versesCount + 1, TUTORIAL_ROUNDS)}
              onOpenSettings={() => setScreen('settings')}
              onVersePlayed={incrementVersesCount}
            />
          </View>
          {screen === 'settings' && (
            <SettingsScreen
              selectedModeId={selectedModeId}
              selectedMode={selectedMode}
              onSelectMode={setSelectedModeId}
              onBack={() => setScreen('game')}
            />
          )}
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  splash: { backgroundColor: '#FFFFFF' },
  game: { flex: 1 },
  hidden: { display: 'none' },
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
});
