import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { BlurTargetView } from 'expo-blur';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useIsFocused } from 'expo-router';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

import { hasInterstitialTrigger, useInterstitial } from '@/ads/adManager';
import { adConfig } from '@/ads/config';
import { TabBar } from '@/components/nav/tab-bar';
import { HomeScreen, HomeTopBar } from '@/components/screens/HomeScreen';
import { SettingsScreen } from '@/components/screens/SettingsScreen';
import { ShelfScreen } from '@/components/screens/ShelfScreen';
import { useRootBlurTarget } from '@/components/ui/blur-target-context';
import { useStories, type Story } from '@/content';
import { useUIStore, type TabIndex } from '@/store/ui';

export default function TabsPagerScreen() {
  const { width } = useWindowDimensions();
  const pagerRef = useAnimatedRef<Animated.ScrollView>();
  const activeIndex = useUIStore((state) => state.activeTab);
  const setActiveTab = useUIStore((state) => state.setActiveTab);
  const homeRequestId = useUIStore((state) => state.homeRequestId);
  const interstitialRequestId = useUIStore((state) => state.interstitialRequestId);
  const interstitialHandledId = useUIStore((state) => state.interstitialHandledId);
  const markInterstitialHandled = useUIStore((state) => state.markInterstitialHandled);
  const { show } = useInterstitial({ firstOpen: false });
  const isFocused = useIsFocused();
  const stageRef = useRef<ComponentRef<typeof View> | null>(null);
  const { setTargetRef } = useRootBlurTarget();

  const stories = useStories();
  const [activeBackdropSlug, setActiveBackdropSlug] = useState<string | null>(null);

  const backdropStory =
    (activeBackdropSlug ? stories.find((s) => s.slug === activeBackdropSlug) : undefined) ??
    stories[0];

  const handleActiveStoryChange = useCallback((story: Story) => {
    setActiveBackdropSlug((prev) => (prev === story.slug ? prev : story.slug));
  }, []);

  useEffect(() => {
    if (isFocused) {
      setTargetRef(stageRef);
    }
  }, [isFocused, setTargetRef]);

  const scrollX = useSharedValue(activeIndex * width);

  useEffect(() => {
    if (interstitialRequestId === 0) return;
    if (interstitialRequestId === interstitialHandledId) return;
    if (activeIndex !== 0) return;
    if (!isFocused) return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;

    const tryShow = () => {
      if (cancelled) return;
      if (!hasInterstitialTrigger()) {
        attempts += 1;
        if (attempts <= 5) {
          timer = setTimeout(tryShow, 1000);
        }
        return;
      }
      markInterstitialHandled(interstitialRequestId);
      const zone = adConfig.zones.interstitial;
      if (zone) void show(zone);
    };

    timer = setTimeout(tryShow, 400);
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [
    interstitialRequestId,
    interstitialHandledId,
    activeIndex,
    isFocused,
    markInterstitialHandled,
    show,
  ]);

  const onChangeTab = useCallback(
    (index: number) => {
      if (index < 0 || index > 2) return;
      setActiveTab(index as TabIndex);
      pagerRef.current?.scrollTo({ x: index * width, animated: true });
    },
    [width, setActiveTab, pagerRef],
  );

  useEffect(() => {
    if (homeRequestId === 0) return;
    pagerRef.current?.scrollTo({ x: 0, animated: true });
  }, [homeRequestId, width, pagerRef]);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
    },
  });

  const onMomentumScrollEnd = useCallback(
    (event: { nativeEvent: { contentOffset: { x: number } } }) => {
      if (width <= 0) return;
      const idx = Math.min(2, Math.max(0, Math.round(event.nativeEvent.contentOffset.x / width)));
      setActiveTab(idx as TabIndex);
    },
    [width, setActiveTab],
  );

  const openSaved = useCallback(() => {
    onChangeTab(1);
  }, [onChangeTab]);

  const topBarAnimStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      scrollX.value,
      [0, Math.max(1, width * 0.45)],
      [1, 0],
      Extrapolation.CLAMP,
    );
    const translateY = interpolate(
      scrollX.value,
      [0, Math.max(1, width * 0.45)],
      [0, -14],
      Extrapolation.CLAMP,
    );
    return {
      opacity,
      transform: [{ translateY }],
    };
  });

  const stageContent = (
    <View style={{ flex: 1, backgroundColor: '#07070B' }}>
      {/* Shared blurred background reflecting the first visible story in the scroll */}
      {backdropStory ? (
        <Image
          source={backdropStory.cardCover as any}
          style={[StyleSheet.absoluteFill as any, { opacity: 0.58 }]}
          contentFit="cover"
          cachePolicy="memory-disk"
          blurRadius={Platform.OS === 'ios' ? 24 : 10}
          transition={180}
        />
      ) : null}
      <LinearGradient
        colors={['rgba(10, 9, 14, 0.54)', 'rgba(8, 8, 12, 0.80)', '#060609']}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <Animated.ScrollView
        ref={pagerRef}
        horizontal
        pagingEnabled
        nestedScrollEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={scrollHandler}
        onMomentumScrollEnd={onMomentumScrollEnd as never}
        style={{ flex: 1 }}>
        <View style={{ width }}>
          <HomeScreen onActiveStoryChange={handleActiveStoryChange} />
        </View>
        <View style={{ width }}>
          <ShelfScreen />
        </View>
        <View style={{ width }}>
          <SettingsScreen />
        </View>
      </Animated.ScrollView>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#050508' }}>
      {Platform.OS === 'android' ? (
        <BlurTargetView ref={stageRef} style={{ flex: 1 }}>
          {stageContent}
        </BlurTargetView>
      ) : (
        stageContent
      )}

      <Animated.View
        pointerEvents={activeIndex === 0 ? 'box-none' : 'none'}
        style={[
          { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 30 },
          topBarAnimStyle,
        ]}>
        <HomeTopBar blurTarget={stageRef} onOpenSaved={openSaved} />
      </Animated.View>

      <TabBar
        activeIndex={activeIndex}
        onChangeTab={onChangeTab}
        blurTarget={stageRef}
        scrollX={scrollX}
        pageWidth={width}
      />
    </View>
  );
}
