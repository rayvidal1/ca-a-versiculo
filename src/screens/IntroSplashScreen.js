import { memo, useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

const GRID = ['HEKUN', 'BZAYR', 'JESUS', 'TMNCO', 'LLOJQ'];
const SIZE = 250;
const CELL = SIZE / 5;

function IntroSplashScreen({ onFinish, ready = true, onLayout }) {
  const { width, height } = useWindowDimensions();
  const onFinishRef = useRef(onFinish);
  const opacity = useRef(new Animated.Value(0)).current;
  const selection = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    if (!ready) return;
    let active = true;
    let finished = false;
    const finish = () => {
      if (!active || finished) return;
      finished = true;
      onFinishRef.current?.();
    };
    opacity.setValue(0);
    selection.setValue(0);
    scale.setValue(1);
    const animation = Animated.sequence([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(selection, {
        toValue: SIZE,
        duration: 750,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: false,
      }),
      Animated.timing(scale, {
        toValue: 1.035,
        duration: 150,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 1,
        duration: 150,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
    ]);
    // Cap the intro without adding a minimum loading delay.
    const timer = setTimeout(finish, 1800);
    animation.start(({ finished: completed }) => {
      if (completed) {
        clearTimeout(timer);
        finish();
      }
    });
    return () => {
      active = false;
      clearTimeout(timer);
      animation.stop();
    };
  }, [ready, opacity, scale, selection]);

  const fit = Math.min((width - 48) / SIZE, (height - 48) / SIZE, 1);

  return (
    <View style={styles.container} onLayout={onLayout}>
      <Animated.View
        pointerEvents="none"
        accessible
        accessibilityLabel="Caça-Palavra Bíblico: JESUS"
        style={[styles.stage, { opacity, transform: [{ scale: Animated.multiply(scale, fit) }] }]}
      >
        <View style={styles.grid}>
          {GRID.map((row, rowIndex) => (
            <View key={rowIndex} style={styles.row}>
              {row.split('').map((letter, columnIndex) => (
                <View key={columnIndex} style={styles.cell}>
                  <Text style={styles.letter}>{letter}</Text>
                </View>
              ))}
            </View>
          ))}
        </View>
        <Animated.View style={[styles.selection, { width: selection }]}>
          <View style={styles.selectedRow}>
            {GRID[2].split('').map((letter, index) => (
              <View key={index} style={styles.selectedCell}>
                <Text style={[styles.letter, styles.selectedLetter]}>{letter}</Text>
              </View>
            ))}
          </View>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

export default memo(IntroSplashScreen);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  stage: { width: SIZE, height: SIZE },
  grid: { borderTopWidth: 1, borderLeftWidth: 1, borderColor: '#A5A5A5' },
  row: { flexDirection: 'row', height: CELL },
  cell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#A5A5A5',
  },
  letter: { fontSize: 29, fontWeight: '800', color: '#242424' },
  selection: {
    position: 'absolute',
    left: 0,
    top: CELL * 2,
    height: CELL,
    borderRadius: CELL / 2,
    overflow: 'hidden',
    backgroundColor: '#ED292D',
  },
  selectedRow: { width: SIZE, height: CELL, flexDirection: 'row' },
  selectedCell: { width: CELL, alignItems: 'center', justifyContent: 'center' },
  selectedLetter: { color: '#FFFFFF' },
});
