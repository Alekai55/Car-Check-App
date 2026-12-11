import { useEffect, useState } from 'react';
import { Image, Platform, StyleSheet, useWindowDimensions, View, type ImageSourcePropType } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { Brand } from '@/constants/theme';

/**
 * Entry animation built from the logo layers (`scripts/make-intro-layers.py`).
 * Starts like the native splash (centred car on brand green), then the car settles into
 * its logo spot, the clipboard pops in and each row is ticked.
 *
 * - iOS: the splash car is 200 pt, same as here, so the hand-off is seamless.
 * - Android 12+: the system splash shows a smaller car inside a circle, so the car here
 *   starts at that size and cross-fades in, then grows to fit the screen (tablets too).
 */

const SIZE = 200; // logo box in pt; same as the iOS splash `imageWidth`
const CROP_X = 176; // symbol px where the layers are cropped
const CROP_SIDE = 671;
const toPt = (px: number) => ((px - CROP_X) * SIZE) / CROP_SIDE;

// Car offset from its logo position to the screen centre (matches splash-icon.png).
const CAR_DX = (25 * SIZE) / CROP_SIDE;
const CAR_DY = (68 * SIZE) / CROP_SIDE;

const LINE = { from: toPt(606), to: toPt(725) };
const CHECK = { from: toPt(736), to: toPt(790) };

const ROWS: { line: ImageSourcePropType; check: ImageSourcePropType }[] = [
  { line: require('@/../assets/images/intro/line-0.png'), check: require('@/../assets/images/intro/check-0.png') },
  { line: require('@/../assets/images/intro/line-1.png'), check: require('@/../assets/images/intro/check-1.png') },
  { line: require('@/../assets/images/intro/line-2.png'), check: require('@/../assets/images/intro/check-2.png') },
  { line: require('@/../assets/images/intro/line-3.png'), check: require('@/../assets/images/intro/check-3.png') },
];

const T = {
  car: 200,
  board: 450,
  rows: 800,
  rowStep: 170,
  checkLag: 130,
  hold: 350,
};
const EXIT_AT = T.rows + T.rowStep * (ROWS.length - 1) + T.checkLag + 340 + T.hold;

const IS_ANDROID = Platform.OS === 'android';
// Android splash: 288 dp icon, car drawn at 60% of it (see make-intro-layers.py).
const CAR_WIDTH = ((795 - 178) * SIZE) / CROP_SIDE;
const ANDROID_START_SCALE = (288 * 0.6 * ((795 - 178) / CROP_SIDE)) / CAR_WIDTH;

type Props = {
  /** Called once the first frame is drawn: hide the native splash here. */
  onReady: () => void;
  onFinish: () => void;
};

export function IntroAnimation({ onReady, onFinish }: Props) {
  const reduceMotion = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const [ready, setReady] = useState(false);

  // Bigger logo on Android tablets; iOS keeps the splash size.
  const finalScale = IS_ANDROID ? Math.min(1.7, Math.max(1, (Math.min(width, height) * 0.55) / SIZE)) : 1;
  const startScale = IS_ANDROID ? ANDROID_START_SCALE : 1;

  const car = useSharedValue(0);
  const board = useSharedValue(0);
  const lines = [useSharedValue(0), useSharedValue(0), useSharedValue(0), useSharedValue(0)];
  const checks = [useSharedValue(0), useSharedValue(0), useSharedValue(0), useSharedValue(0)];
  const exit = useSharedValue(0);
  const enter = useSharedValue(IS_ANDROID ? 0 : 1);

  // Start once the car image is on screen; fall back in case `onLoadEnd` never fires.
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!ready) return;
    onReady();
    const done = (finished?: boolean) => {
      'worklet';
      if (finished) runOnJS(onFinish)();
    };

    if (reduceMotion) {
      enter.value = 1;
      car.value = 1;
      board.value = 1;
      lines.forEach((v) => (v.value = 1));
      checks.forEach((v) => (v.value = 1));
      exit.value = withDelay(600, withTiming(1, { duration: 250 }, done));
      return;
    }

    const out = Easing.out(Easing.cubic);
    enter.value = withTiming(1, { duration: 300, easing: out });
    car.value = withDelay(T.car, withTiming(1, { duration: 500, easing: out }));
    board.value = withDelay(T.board, withSpring(1, { damping: 11, stiffness: 140 }));
    ROWS.forEach((_, i) => {
      const at = T.rows + i * T.rowStep;
      lines[i].value = withDelay(at, withTiming(1, { duration: 220, easing: out }));
      checks[i].value = withDelay(at + T.checkLag, withTiming(1, { duration: 340 }));
    });
    exit.value = withDelay(EXIT_AT, withTiming(1, { duration: 420, easing: Easing.in(Easing.quad) }, done));
    // Shared values are stable; run once when ready.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: 1 - Math.max(0, exit.value * 1.4 - 0.4),
  }));

  const logoStyle = useAnimatedStyle(() => ({
    opacity: enter.value * (1 - exit.value),
    transform: [
      { scale: (startScale + (finalScale - startScale) * car.value) * (1 + exit.value * 0.25) },
    ],
  }));

  const carStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: CAR_DX * (1 - car.value) },
      { translateY: CAR_DY * (1 - car.value) },
      // Small suspension dip as it moves.
      { scaleY: 1 - 0.05 * Math.sin(car.value * Math.PI) },
    ],
  }));

  const boardStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, board.value * 2),
    transform: [
      { translateX: 40 * (1 - board.value) },
      { translateY: 60 * (1 - board.value) },
      { rotate: `${14 * (1 - board.value)}deg` },
      { scale: 0.5 + 0.5 * board.value },
    ],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, styles.backdrop, backdropStyle]}>
      <Animated.View style={[styles.logo, logoStyle]}>
        <Animated.Image
          source={require('@/../assets/images/intro/car.png')}
          style={[styles.layer, carStyle]}
          onLoadEnd={() => setReady(true)}
        />
        <Animated.View style={[styles.layer, boardStyle]}>
          <Image source={require('@/../assets/images/intro/board.png')} style={styles.layer} />
          {ROWS.map((row, i) => (
            <View key={i} style={styles.layer}>
              <Reveal progress={lines[i]} range={LINE} source={row.line} />
              <Reveal progress={checks[i]} range={CHECK} source={row.check} pop />
            </View>
          ))}
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}

/** Draws a full-size layer left to right by widening a clipping window. */
function Reveal({
  progress,
  range,
  source,
  pop,
}: {
  progress: SharedValue<number>;
  range: { from: number; to: number };
  source: ImageSourcePropType;
  pop?: boolean;
}) {
  // With `pop`, the tick is drawn in the first 60% and bounces in the rest.
  const clipStyle = useAnimatedStyle(() => {
    const draw = pop ? Math.min(1, progress.value / 0.6) : progress.value;
    const bounce = pop ? Math.max(0, (progress.value - 0.6) / 0.4) : 0;
    return {
      width: (range.to - range.from) * draw,
      transform: [{ scale: 1 + 0.25 * Math.sin(bounce * Math.PI) }],
    };
  });

  return (
    <Animated.View style={[styles.clip, { left: range.from }, clipStyle]}>
      <Image source={source} style={[styles.layer, { left: -range.from }]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    backgroundColor: Brand.green,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  logo: {
    width: SIZE,
    height: SIZE,
  },
  layer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: SIZE,
    height: SIZE,
  },
  clip: {
    position: 'absolute',
    top: 0,
    height: SIZE,
    overflow: 'hidden',
  },
});
