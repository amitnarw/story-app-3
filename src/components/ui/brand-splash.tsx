import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { AmbientBackdrop } from './ambient-backdrop';
import { AppText } from './app-text';
import { GlassSurface } from './glass-surface';
import { APP_NAME } from '@/config/branding';
import { useTheme } from '@/theme/ThemeProvider';

const HOLD = 1300;
const FADE_OUT = 320;

const brandLogo = require('../../../assets/brand/app-logo.png');

type BrandSplashProps = {
  onFinish: () => void;
};

export function BrandSplash({ onFinish }: BrandSplashProps) {
  const { colors } = useTheme();
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withDelay(HOLD, withTiming(0, { duration: FADE_OUT }));
    const timer = setTimeout(onFinish, HOLD + FADE_OUT);
    return () => clearTimeout(timer);
  }, [opacity, onFinish]);

  const fadeStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        { backgroundColor: '#050508', zIndex: 1000, elevation: 1000 },
        fadeStyle,
      ]}
      pointerEvents="auto">
      <AmbientBackdrop />
      <View className="flex-1 items-center justify-center px-6">
        <GlassSurface borderRadius={32} intensity={40} tintOpacity={0.38} style={{ padding: 10 }}>
          <Image
            source={brandLogo}
            style={{ width: 240, height: 240, borderRadius: 24 }}
            contentFit="cover"
            accessibilityLabel={APP_NAME}
          />
        </GlassSurface>
        <View className="mt-6">
          <AppText
            variant="display"
            tone="ink"
            className="text-center text-[26px] leading-tight"
            style={{ color: colors.ink }}>
            {APP_NAME}
          </AppText>
        </View>
      </View>
    </Animated.View>
  );
}
