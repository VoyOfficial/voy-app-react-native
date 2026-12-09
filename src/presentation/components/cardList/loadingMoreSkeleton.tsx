import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, LayoutChangeEvent, View } from 'react-native';
import { useTheme } from 'styled-components/native';
import { SkeletonFrame, SkeletonShine } from './styles';

const PULSE_MIN = 0.55;
const PULSE_MAX = 1;
const PULSE_MS = 750;
const SHINE_MS = 1400;

type Props = {
  testID?: string;
};

/**
 * Full-width load-more footer matching ListCard size. Outer View keeps a
 * stable Maestro/testID host; pulse + shine run on Animated children only
 * (opacity on the host hid the node from Android accessibility during E2E).
 */
const LoadingMoreSkeleton = ({ testID }: Props) => {
  const theme = useTheme();
  const pulse = useRef(new Animated.Value(PULSE_MIN)).current;
  const shine = useRef(new Animated.Value(0)).current;
  const [frameWidth, setFrameWidth] = useState(theme.tokens.cardHeight);

  useEffect(() => {
    // Jest fake timers can leave RAF undefined; keep a static skeleton then.
    if (typeof requestAnimationFrame !== 'function') {
      return undefined;
    }

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: PULSE_MAX,
          duration: PULSE_MS,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: PULSE_MIN,
          duration: PULSE_MS,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    const shineLoop = Animated.loop(
      Animated.timing(shine, {
        toValue: 1,
        duration: SHINE_MS,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );

    pulseLoop.start();
    shineLoop.start();

    return () => {
      pulseLoop.stop();
      shineLoop.stop();
    };
  }, [pulse, shine]);

  const onFrameLayout = (event: LayoutChangeEvent) => {
    const nextWidth = event.nativeEvent.layout.width;
    if (nextWidth > 0 && nextWidth !== frameWidth) {
      setFrameWidth(nextWidth);
    }
  };

  const shineTranslateX = shine.interpolate({
    inputRange: [0, 1],
    outputRange: [-frameWidth, frameWidth],
  });

  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Carregando mais lugares"
      importantForAccessibility="yes"
    >
      <SkeletonFrame style={{ opacity: pulse }} onLayout={onFrameLayout}>
        <SkeletonShine
          style={{
            transform: [{ translateX: shineTranslateX }],
          }}
        />
      </SkeletonFrame>
    </View>
  );
};

export default LoadingMoreSkeleton;
