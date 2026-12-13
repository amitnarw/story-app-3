import {
  Fragment,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type ComponentType,
  type ReactElement,
} from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
  type ScrollViewInstance,
  type ViewProps,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurTargetView } from 'expo-blur';
import { router, useLocalSearchParams } from 'expo-router';
import MaskedView from '@react-native-masked-view/masked-view';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { BookOpen, Headphones, Heart, Minus, Plus, X } from 'lucide-react-native';

import { markStoryClosedForInterstitial, showRewarded } from '@/ads/adManager';
import { AdSlot } from '@/components/ads/AdSlot';
import { InlineNativeAdCard } from '@/components/ads/InlineNativeAdCard';
import { StoryAudioPlayer } from '@/components/stories/StoryAudioPlayer';
import { StoryBlock } from '@/components/stories/StoryBlock';
import { AppText } from '@/components/ui/app-text';
import { ConfirmSheet } from '@/components/ui/confirm-sheet';
import { GlassSurface } from '@/components/ui/glass-surface';
import { PressableScale } from '@/components/ui/pressable-scale';
import { useStory, type Story } from '@/content';
import { useI18n } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { useNow } from '@/lib/use-now';
import { useIsFavorite, useLibrary } from '@/store/library';
import { MAX_TEXT_SCALE, MIN_TEXT_SCALE, useSettings } from '@/store/settings';
import { useTheme } from '@/theme/ThemeProvider';

const FadeMaskView = MaskedView as unknown as ComponentType<
  ViewProps & {
    maskElement: ReactElement;
    androidRenderingMode?: 'software' | 'hardware';
  }
>;

function close() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/home');
  }
}

const StoryBackdrop = memo(function StoryBackdrop({ source }: { source: any }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Image
        source={source}
        style={[StyleSheet.absoluteFill as any, { opacity: 0.78 }]}
        contentFit="cover"
        cachePolicy="memory-disk"
        blurRadius={Platform.OS === 'ios' ? 24 : 10}
      />
      <LinearGradient
        colors={['rgba(7, 9, 14, 0.34)', 'rgba(8, 12, 20, 0.74)', 'rgba(5, 6, 10, 0.92)']}
        locations={[0, 0.48, 1]}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
});

const StoryHeroImage = memo(function StoryHeroImage({
  source,
  title,
}: {
  source: any;
  title: string;
}) {
  return (
    <FadeMaskView
      androidRenderingMode="hardware"
      style={StyleSheet.absoluteFill}
      maskElement={
        <LinearGradient
          colors={['rgba(0, 0, 0, 1)', 'rgba(0, 0, 0, 1)', 'rgba(0, 0, 0, 0)']}
          locations={[0, 0.42, 1]}
          style={StyleSheet.absoluteFill}
        />
      }>
      <Image
        source={source}
        style={StyleSheet.absoluteFill as any}
        contentFit="cover"
        cachePolicy="memory-disk"
        alt={title}
      />
      <LinearGradient
        colors={['rgba(0, 0, 0, 0.28)', 'rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0.42)']}
        locations={[0, 0.25, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
    </FadeMaskView>
  );
});

const StoryReaderChapters = memo(function StoryReaderChapters({
  chapters,
  chapterOffsets,
  adAfterIndexes,
  scale,
}: {
  chapters: Story['chapters'];
  chapterOffsets: number[];
  adAfterIndexes: Set<number>;
  scale: number;
}) {
  return (
    <>
      {chapters.map((chapter, chapterIdx) => {
        const offset = chapterOffsets[chapterIdx] ?? 0;
        return (
          <Fragment key={`chapter-${chapterIdx}`}>
            {chapter.blocks.map((block, blockIdx) => {
              const globalIdx = offset + blockIdx;
              const isFirst = globalIdx === 0;
              const showAdAfter = adAfterIndexes.has(globalIdx);
              return (
                <Fragment key={`block-${globalIdx}`}>
                  <StoryBlock
                    block={
                      isFirst && block.kind === 'paragraph'
                        ? { ...block, dropCap: true }
                        : block
                    }
                    scale={scale}
                  />
                  {showAdAfter && (
                    <View style={{ marginVertical: 14 }}>
                      <InlineNativeAdCard index={globalIdx} />
                    </View>
                  )}
                </Fragment>
              );
            })}
          </Fragment>
        );
      })}
    </>
  );
});

export default function StoryScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { width } = useWindowDimensions();

  const story = useStory(slug);
  const adsConsented = useSettings((state) => state.adsConsented);
  const scale = useSettings((state) => state.readerTextScale);
  const increaseTextScale = useSettings((state) => state.increaseTextScale);
  const decreaseTextScale = useSettings((state) => state.decreaseTextScale);
  const audioUnlockedUntil = useSettings((state) => state.audioUnlockedUntil);
  const unlockAudio = useSettings((state) => state.unlockAudio);
  const saved = useIsFavorite(slug ?? '');
  const toggleFavorite = useLibrary((state) => state.toggleFavorite);
  const setReadingProgress = useLibrary((state) => state.setReadingProgress);

  const [readerReady, setReaderReady] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [unlockVisible, setUnlockVisible] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);

  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const storyStageRef = useRef<ComponentRef<typeof View> | null>(null);
  const contentTopYRef = useRef(0);
  const progressPercentRef = useRef(0);
  const latestRatioRef = useRef(0);
  const lastSavedAtRef = useRef(0);
  const storySlugRef = useRef(story?.slug);

  const now = useNow(30_000);
  const { t } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    storySlugRef.current = story?.slug;
  }, [story?.slug]);

  // Let the card-to-details zoom spring launch on frame 0 before mounting heavy
  // reader blocks, ExoPlayer audio, and ad views.
  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const rafId = requestAnimationFrame(() => {
      timer = setTimeout(() => {
        if (!cancelled) setReaderReady(true);
      }, 190);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      if (timer) clearTimeout(timer);
    };
  }, [slug]);

  const flushReadingProgress = useCallback(
    (force = false) => {
      const activeSlug = storySlugRef.current;
      if (!activeSlug) return;
      const tNow = Date.now();
      if (!force && tNow - lastSavedAtRef.current < 2000) return;
      lastSavedAtRef.current = tNow;
      if (latestRatioRef.current > 0) {
        setReadingProgress(activeSlug, latestRatioRef.current);
      }
    },
    [setReadingProgress],
  );

  useEffect(() => {
    return () => {
      flushReadingProgress(true);
      markStoryClosedForInterstitial();
    };
  }, [flushReadingProgress]);

  const canDecrease = scale > MIN_TEXT_SCALE + 0.01;
  const canIncrease = scale < MAX_TEXT_SCALE - 0.01;

  const chapterBlockCounts = useMemo(
    () => story?.chapters.map((ch) => ch.blocks.length) ?? [],
    [story?.chapters],
  );

  const chapterOffsets = useMemo(() => {
    return chapterBlockCounts.reduce((acc, n) => {
      acc.push(acc.length ? acc[acc.length - 1] + n : 0);
      return acc;
    }, [] as number[]);
  }, [chapterBlockCounts]);

  const adAfterIndexes = useMemo(() => {
    const total = chapterBlockCounts.reduce((sum, count) => sum + count, 0);
    const set = new Set<number>();
    if (!adsConsented) return set;
    // Cap inline native ads to at most 2 placements per story to keep scrolling smooth.
    if (total > 6) set.add(6);
    if (total > 18) set.add(18);
    return set;
  }, [chapterBlockCounts, adsConsented]);

  const onScroll = useCallback(
    (event: any) => {
      const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
      const maxScroll = Math.max(1, contentSize.height - layoutMeasurement.height);
      const ratio = Math.min(1, Math.max(0, contentOffset.y / maxScroll));
      latestRatioRef.current = ratio;

      const pct = Math.round(ratio * 100);
      if (Math.abs(pct - progressPercentRef.current) >= 2 || pct === 0 || pct === 100) {
        progressPercentRef.current = pct;
        setProgressPercent(pct);
      }
      flushReadingProgress(false);
    },
    [flushReadingProgress],
  );

  const onScrollEnd = useCallback(() => {
    flushReadingProgress(true);
  }, [flushReadingProgress]);

  const unlockedUntil = story ? (audioUnlockedUntil[story.slug] ?? 0) : 0;
  const audioLocked = adsConsented && unlockedUntil <= now;

  const requestAudioUnlock = useCallback(() => {
    setUnlockError(null);
    setUnlockVisible(true);
  }, []);

  const cancelAudioUnlock = useCallback(() => {
    if (unlocking) return;
    setUnlockVisible(false);
    setUnlockError(null);
  }, [unlocking]);

  const confirmAudioUnlock = useCallback(async () => {
    if (!story || !adsConsented || unlocking) return;
    setUnlocking(true);
    setUnlockError(null);
    try {
      const outcome = await showRewarded();
      if (outcome?.kind === 'earned') {
        unlockAudio(story.slug, 7);
        setUnlockVisible(false);
        return;
      }
      if (outcome?.kind === 'user-closed') {
        setUnlockVisible(false);
        return;
      }
      setUnlockError(t('audio.unlockFailed'));
    } finally {
      setUnlocking(false);
    }
  }, [story, adsConsented, unlocking, unlockAudio, t]);

  if (!story) return null;

  const headerTop = Math.max(insets.top, 12);
  const heroHeight = Math.max(290, Math.round(width * 0.78));
  const authorInitial = [...story.author][0] ?? 'S';

  const scrollToReader = () => {
    haptics.tap();
    scrollRef.current?.scrollTo({
      y: Math.max(0, contentTopYRef.current - headerTop - 16),
      animated: true,
    });
  };

  const pageBody = (
    <View style={{ flex: 1, backgroundColor: '#06070B' }}>
      <StoryBackdrop source={story.cover} />

      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onScroll={onScroll}
        onScrollEndDrag={onScrollEnd}
        onMomentumScrollEnd={onScrollEnd}
        scrollEventThrottle={48}
        removeClippedSubviews={Platform.OS === 'android'}
        contentContainerStyle={{
          paddingBottom: 140,
        }}>
        {/* Top Hero Image masked with a vertical alpha gradient so it fades out seamlessly */}
        <View style={{ minHeight: heroHeight, width: '100%', justifyContent: 'flex-end' }}>
          <StoryHeroImage source={story.cover} title={story.title} />

          <View
            style={{
              paddingHorizontal: 22,
              paddingTop: headerTop + 56,
              paddingBottom: 16,
              alignItems: 'center',
            }}>
            <AppText
              style={{
                fontSize: Math.round(26 * scale),
                fontWeight: '700',
                color: '#FFFFFF',
                lineHeight: Math.round(33 * scale),
                textAlign: 'center',
                letterSpacing: -0.4,
                textShadowColor: 'rgba(0, 0, 0, 0.45)',
                textShadowOffset: { width: 0, height: 2 },
                textShadowRadius: 8,
              }}>
              {story.title}
            </AppText>
            <AppText
              style={{
                fontSize: Math.round(13.5 * scale),
                color: 'rgba(255, 255, 255, 0.8)',
                marginTop: 7,
                textAlign: 'center',
              }}>
              {story.author} · {story.minutes} min read · {progressPercent}%
            </AppText>
          </View>
        </View>

        {/* Action Bar: Listen/Read + Save + Decrease/Increase Text Size */}
        <View style={{ paddingHorizontal: 18, marginTop: 4 }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              padding: 4,
              borderRadius: 999,
              backgroundColor: 'rgba(255, 255, 255, 0.11)',
              gap: 4,
            }}>
            <PressableScale
              scaleTo={0.96}
              onPress={scrollToReader}
              style={{
                flex: 1.05,
                minHeight: 44,
                borderRadius: 999,
                backgroundColor: '#FFFFFF',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                paddingHorizontal: 8,
              }}>
              {story.audio ? (
                <Headphones size={16} color="#09090D" strokeWidth={2.2} />
              ) : (
                <BookOpen size={16} color="#09090D" strokeWidth={2.2} />
              )}
              <AppText
                numberOfLines={1}
                style={{ fontSize: Math.round(13.5 * Math.min(1.15, scale)), fontWeight: '700', color: '#09090D' }}>
                {story.audio ? t('audio.listen') : t('home.read')}
              </AppText>
            </PressableScale>

            <PressableScale
              scaleTo={0.96}
              onPress={() => {
                haptics.selection();
                toggleFavorite(story.slug);
              }}
              style={{
                flex: 1,
                minHeight: 44,
                borderRadius: 999,
                backgroundColor: saved ? 'rgba(224, 159, 110, 0.24)' : 'transparent',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                paddingHorizontal: 8,
              }}>
              <Heart
                size={16}
                color={saved ? colors.accent : '#FFFFFF'}
                fill={saved ? colors.accent : 'transparent'}
                strokeWidth={2}
              />
              <AppText
                numberOfLines={1}
                style={{
                  fontSize: Math.round(13.5 * Math.min(1.15, scale)),
                  fontWeight: '600',
                  color: saved ? colors.accent : 'rgba(255, 255, 255, 0.9)',
                }}>
                {t('tabs.saved')}
              </AppText>
            </PressableScale>

            {/* Proper Decrease / Increase Text Size controls */}
            <View
              style={{
                flex: 1.05,
                minHeight: 44,
                borderRadius: 999,
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                paddingHorizontal: 4,
              }}>
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel="Decrease text size"
                scaleTo={0.9}
                disabled={!canDecrease}
                onPress={() => {
                  haptics.tap();
                  decreaseTextScale();
                }}
                style={{
                  flex: 1,
                  minHeight: 38,
                  borderRadius: 999,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 2,
                  opacity: canDecrease ? 1 : 0.35,
                }}>
                <Minus size={13} color="#FFFFFF" strokeWidth={2.4} />
                <AppText style={{ fontSize: 12.5, fontWeight: '700', color: '#FFFFFF' }}>
                  A
                </AppText>
              </PressableScale>

              <View
                style={{
                  width: 1,
                  height: 18,
                  backgroundColor: 'rgba(255, 255, 255, 0.16)',
                }}
              />

              <PressableScale
                accessibilityRole="button"
                accessibilityLabel="Increase text size"
                scaleTo={0.9}
                disabled={!canIncrease}
                onPress={() => {
                  haptics.tap();
                  increaseTextScale();
                }}
                style={{
                  flex: 1,
                  minHeight: 38,
                  borderRadius: 999,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 2,
                  opacity: canIncrease ? 1 : 0.35,
                }}>
                <Plus size={13} color="#FFFFFF" strokeWidth={2.4} />
                <AppText style={{ fontSize: 14, fontWeight: '700', color: '#FFFFFF' }}>
                  A
                </AppText>
              </PressableScale>
            </View>
          </View>
        </View>

        {/* Translucent Glass Cards Section */}
        <View
          onLayout={(e) => {
            contentTopYRef.current = e.nativeEvent.layout.y;
          }}
          style={{ paddingHorizontal: 18, marginTop: 18 }}>
          {readerReady && story.audio ? (
            <View style={{ marginBottom: 16 }}>
              <StoryAudioPlayer
                source={story.audio.source}
                locked={audioLocked}
                onRequestUnlock={requestAudioUnlock}
              />
            </View>
          ) : story.audio ? (
            <View
              style={{
                height: 132,
                borderRadius: 26,
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                marginBottom: 16,
              }}
            />
          ) : null}

          {/* Frosted Glass Reader Card (borderless) */}
          <GlassSurface
            borderRadius={28}
            tintOpacity={0.56}
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
            }}
            contentStyle={{ paddingHorizontal: 20, paddingTop: 22, paddingBottom: 12 }}>
            <View style={{ alignItems: 'center', marginBottom: 18 }}>
              <View
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  backgroundColor: 'rgba(255, 255, 255, 0.16)',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 8,
                }}>
                <AppText style={{ fontSize: Math.round(13 * scale), fontWeight: '700', color: '#FFFFFF' }}>
                  {authorInitial}
                </AppText>
              </View>
              <AppText style={{ fontSize: Math.round(12.5 * scale), fontWeight: '600', color: 'rgba(255, 255, 255, 0.72)' }}>
                {story.author}
              </AppText>
              {story.summary ? (
                <AppText
                  style={{
                    fontSize: Math.round(14.5 * scale),
                    fontStyle: 'italic',
                    color: 'rgba(255, 255, 255, 0.88)',
                    lineHeight: Math.round(22 * scale),
                    textAlign: 'center',
                    marginTop: 10,
                  }}>
                  “{story.summary}”
                </AppText>
              ) : null}
              <View
                style={{
                  width: 56,
                  height: 1,
                  backgroundColor: 'rgba(255, 255, 255, 0.14)',
                  marginTop: 18,
                }}
              />
            </View>

            {readerReady ? (
              <StoryReaderChapters
                chapters={story.chapters}
                chapterOffsets={chapterOffsets}
                adAfterIndexes={adAfterIndexes}
                scale={scale}
              />
            ) : (
              <View style={{ gap: 14, paddingBottom: 24 }}>
                <View style={{ height: 16, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.07)', width: '92%' }} />
                <View style={{ height: 16, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.06)', width: '100%' }} />
                <View style={{ height: 16, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.05)', width: '78%' }} />
              </View>
            )}
          </GlassSurface>

          {readerReady ? (
            <View style={{ alignItems: 'center', marginTop: 22, marginBottom: 12 }}>
              <GlassSurface
                borderRadius={999}
                tintOpacity={0.56}
                contentStyle={{ paddingHorizontal: 18, paddingVertical: 8 }}>
                <AppText style={{ fontSize: Math.round(12 * scale), fontWeight: '600', color: 'rgba(255,255,255,0.68)' }}>
                  ✦ Story complete ✦
                </AppText>
              </GlassSurface>
            </View>
          ) : null}
        </View>
      </ScrollView>

      {/* Floating Apple Invites Top Close Button */}
      <View
        pointerEvents="box-none"
        style={{
          position: 'absolute',
          top: headerTop,
          left: 16,
          right: 16,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 30,
        }}>
        <PressableScale
          scaleTo={0.9}
          onPress={close}
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}>
          <GlassSurface
            liveBlur
            borderRadius={20}
            intensity={64}
            tintOpacity={0.58}
            interactive
            style={{ width: 40, height: 40 }}
            contentStyle={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <X size={20} color="#FFFFFF" strokeWidth={2.2} />
          </GlassSurface>
        </PressableScale>
      </View>

      {/* Bottom Ad Dock with clean dark fade backdrop */}
      {readerReady ? (
        <View
          pointerEvents="box-none"
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            paddingTop: 10,
            paddingBottom: Math.max(insets.bottom, 4),
            backgroundColor: 'rgba(6, 7, 11, 0.92)',
            alignItems: 'center',
            zIndex: 40,
          }}>
          <AdSlot variant="dock" />
        </View>
      ) : null}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#06070B' }}>
      {Platform.OS === 'android' ? (
        <BlurTargetView ref={storyStageRef} style={{ flex: 1 }}>
          {pageBody}
        </BlurTargetView>
      ) : (
        pageBody
      )}

      {unlockVisible && (
        <ConfirmSheet
          visible={unlockVisible}
          title={t('audio.unlockTitle')}
          message={t('audio.unlockBody')}
          confirmLabel={t('audio.unlockConfirm')}
          cancelLabel={t('audio.unlockCancel')}
          busy={unlocking}
          error={unlockError}
          blurTarget={storyStageRef}
          onCancel={cancelAudioUnlock}
          onConfirm={confirmAudioUnlock}
        />
      )}
    </View>
  );
}
