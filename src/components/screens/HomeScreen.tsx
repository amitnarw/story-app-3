import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type RefObject,
} from 'react';
import { FlatList, Platform, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BookOpen, Heart, Search } from 'lucide-react-native';

import { GuideNativeAdCard } from '@/components/ads/GuideNativeAdCard';
import { StoryCard } from '@/components/stories/StoryCard';
import { AppText } from '@/components/ui/app-text';
import { GlassSurface } from '@/components/ui/glass-surface';
import { PressableScale } from '@/components/ui/pressable-scale';
import { useStories, type Story } from '@/content';
import { useI18n } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { useSettings } from '@/store/settings';
import { layout } from '@/theme/scale';
import { useTheme } from '@/theme/ThemeProvider';

type FeedItem =
  | { kind: 'story'; story: Story; key: string }
  | { kind: 'ad'; key: string };

const VIEWABILITY_CONFIG = {
  itemVisiblePercentThreshold: 30,
};

function FeedSeparator() {
  return <View style={{ height: 18 }} />;
}

function shuffleSlugs(slugs: string[], avoidFirst?: string): string[] {
  const arr = [...slugs];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (avoidFirst && arr.length > 1 && arr[0] === avoidFirst) {
    const swapIdx = 1 + Math.floor(Math.random() * (arr.length - 1));
    [arr[0], arr[swapIdx]] = [arr[swapIdx], arr[0]];
  }
  return arr;
}

/**
 * Blurred floating navigation bar for the Home screen. Rendered as a sibling
 * outside the BlurTargetView so Android live blur works cleanly without recursion.
 */
export function HomeTopBar({
  blurTarget,
  onOpenSaved,
}: {
  blurTarget?: RefObject<ComponentRef<typeof View> | null>;
  onOpenSaved?: () => void;
}) {
  const { colors } = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const topPad = Math.max(insets.top, 10);

  return (
    <GlassSurface
      liveBlur
      blurTarget={blurTarget}
      borderRadius={0}
      intensity={68}
      tintOpacity={0.62}
      contentStyle={{
        paddingTop: topPad + 6,
        paddingBottom: 12,
        paddingHorizontal: 18,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
      <AppText
        variant="title"
        font="sans-semibold"
        style={{
          fontSize: 26,
          color: '#FFFFFF',
          letterSpacing: -0.4,
        }}>
        {t('tabs.home')}
      </AppText>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={t('home.a11ySearch')}
          scaleTo={0.9}
          onPress={() => {
            haptics.tap();
            router.push('/search');
          }}
          style={{
            width: 38,
            height: 38,
            borderRadius: 19,
            backgroundColor: 'rgba(255, 255, 255, 0.12)',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Search size={18} color="#FFFFFF" strokeWidth={2.1} />
        </PressableScale>

        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={t('home.a11ySaved')}
          scaleTo={0.9}
          onPress={() => {
            haptics.tap();
            if (onOpenSaved) onOpenSaved();
            else router.push('/favorites');
          }}
          style={{
            width: 38,
            height: 38,
            borderRadius: 19,
            backgroundColor: 'rgba(255, 255, 255, 0.12)',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Heart size={18} color={colors.accent} strokeWidth={2.1} />
        </PressableScale>
      </View>
    </GlassSurface>
  );
}

export const HomeScreen = memo(function HomeScreen({
  onActiveStoryChange,
}: {
  onActiveStoryChange?: (story: Story) => void;
}) {
  const { colors } = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const adsConsented = useSettings((state) => state.adsConsented);
  const stories = useStories();

  const headerOffset = Math.max(insets.top, 10) + 74;

  const [extraCycles, setExtraCycles] = useState<string[][]>([]);

  const storyBySlug = useMemo(
    () => new Map(stories.map((story) => [story.slug, story])),
    [stories],
  );

  const feedItems = useMemo<FeedItem[]>(() => {
    const items: FeedItem[] = [];
    const appendCycle = (cycleStories: Story[], cycleIdx: number) => {
      cycleStories.forEach((story, idx) => {
        items.push({ kind: 'story', story, key: `c${cycleIdx}-${story.slug}` });
        if (adsConsented && (idx + 1) % 6 === 0) {
          items.push({ kind: 'ad', key: `c${cycleIdx}-ad-${idx}` });
        }
      });
    };

    appendCycle(stories, 0);
    extraCycles.forEach((slugList, i) => {
      const resolved = slugList
        .map((slug) => storyBySlug.get(slug))
        .filter((s): s is Story => Boolean(s));
      appendCycle(resolved, i + 1);
    });

    return items;
  }, [stories, extraCycles, storyBySlug, adsConsented]);

  const appendRandomCycle = useCallback(() => {
    if (stories.length === 0) return;
    setExtraCycles((prev) => {
      const lastCycle = prev[prev.length - 1];
      const lastSlug =
        lastCycle && lastCycle.length > 0
          ? lastCycle[lastCycle.length - 1]
          : stories[stories.length - 1]?.slug;
      const next = shuffleSlugs(
        stories.map((s) => s.slug),
        lastSlug,
      );
      return [...prev, next];
    });
  }, [stories]);

  const onActiveStoryRef = useRef(onActiveStoryChange);
  useEffect(() => {
    onActiveStoryRef.current = onActiveStoryChange;
  }, [onActiveStoryChange]);

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: { item?: FeedItem }[] }) => {
      const firstStoryItem = viewableItems.find(
        (entry): entry is { item: Extract<FeedItem, { kind: 'story' }> } =>
          entry.item?.kind === 'story',
      );
      if (firstStoryItem) {
        onActiveStoryRef.current?.(firstStoryItem.item.story);
      }
    },
    [],
  );

  const renderItem = useCallback(
    ({ item, index }: { item: FeedItem; index: number }) =>
      item.kind === 'ad' ? (
        <View
          style={{
            borderRadius: 22,
            overflow: 'hidden',
            backgroundColor: 'rgba(18, 18, 26, 0.72)',
          }}>
          <GuideNativeAdCard index={index} />
        </View>
      ) : (
        <StoryCard
          story={item.story}
          index={index}
          boundPrefix={item.key.split('-')[0]}
          variant="feed"
        />
      ),
    [],
  );

  const listEmpty = (
    <View style={{ alignItems: 'center', paddingHorizontal: 28, paddingTop: 72 }}>
      <GlassSurface
        borderRadius={32}
        tintOpacity={0.72}
        style={{ width: 64, height: 64 }}
        contentStyle={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <BookOpen size={26} color={colors.muted} strokeWidth={1.6} />
      </GlassSurface>
      <AppText
        variant="subtitle"
        font="sans-semibold"
        className="text-[17px] leading-[22px]"
        style={{ textAlign: 'center', marginTop: 16 }}>
        {t('home.emptyTitle')}
      </AppText>
      <AppText
        variant="body"
        tone="muted"
        style={{ textAlign: 'center', marginTop: 6, maxWidth: 280, lineHeight: 20 }}>
        {t('home.emptyBody')}
      </AppText>
    </View>
  );

  return (
    <FlatList<FeedItem>
      data={feedItems}
      keyExtractor={(item) => item.key}
      renderItem={renderItem}
      ItemSeparatorComponent={FeedSeparator}
      ListEmptyComponent={listEmpty}
      onEndReached={appendRandomCycle}
      onEndReachedThreshold={0.45}
      onViewableItemsChanged={onViewableItemsChanged as never}
      viewabilityConfig={VIEWABILITY_CONFIG}
      style={{ flex: 1 }}
      contentContainerStyle={{
        paddingHorizontal: 18,
        paddingTop: headerOffset,
        paddingBottom: layout.tabBarSpace + 30,
      }}
      showsVerticalScrollIndicator={false}
      removeClippedSubviews={Platform.OS === 'android'}
      initialNumToRender={4}
      maxToRenderPerBatch={4}
      updateCellsBatchingPeriod={40}
      windowSize={5}
    />
  );
});
