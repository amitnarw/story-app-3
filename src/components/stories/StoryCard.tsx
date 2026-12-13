import { memo, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { Headphones, Heart } from 'lucide-react-native';
import Transition from 'react-native-screen-transitions';

import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import type { Story } from '@/content';
import { useI18n } from '@/i18n';
import { useIsFavorite, useLibrary } from '@/store/library';
import { useTheme } from '@/theme/ThemeProvider';

type StoryCardProps = {
  story: Story;
  index?: number;
  boundPrefix?: string;
  variant?: 'feed' | 'grid';
};

export const StoryCard = memo(function StoryCard({
  story,
  boundPrefix = 'home',
  variant = 'feed',
}: StoryCardProps) {
  const { colors } = useTheme();
  const { t } = useI18n();
  const saved = useIsFavorite(story.slug);
  const toggleFavorite = useLibrary((state) => state.toggleFavorite);

  const initial = [...story.author][0] ?? '?';
  const boundId = `${boundPrefix}-${story.slug}`;
  const isGrid = variant === 'grid';
  const lastPressAtRef = useRef(0);

  const openStory = () => {
    const now = Date.now();
    if (now - lastPressAtRef.current < 450) return;
    lastPressAtRef.current = now;
    router.push({
      pathname: '/story/[slug]',
      params: { slug: story.slug, boundId },
    });
  };

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={t('story.rowA11y', { title: story.title, author: story.author })}
      scaleTo={0.98}
      onPress={openStory}
      style={{
        width: '100%',
        borderRadius: isGrid ? 18 : 22,
        overflow: 'hidden',
        backgroundColor: isGrid ? 'rgba(20, 20, 28, 0.72)' : 'transparent',
      }}>
      {/* 16:9 card-cover thumbnail that zooms into the details screen */}
      <Transition.Boundary
        id={boundId}
        style={{
          aspectRatio: 16 / 9,
          borderRadius: isGrid ? 18 : 22,
          overflow: 'hidden',
          backgroundColor: colors.surface2,
        }}>
        <Image
          source={story.cardCover as any}
          style={StyleSheet.absoluteFill as any}
          contentFit="cover"
          cachePolicy="memory-disk"
          recyclingKey={story.slug}
          transition={80}
          alt={story.title}
        />

        {story.audio ? (
          <View
            style={{
              position: 'absolute',
              top: isGrid ? 8 : 10,
              right: isGrid ? 8 : 10,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              paddingHorizontal: isGrid ? 8 : 10,
              paddingVertical: isGrid ? 3 : 5,
              borderRadius: 999,
              backgroundColor: 'rgba(12, 12, 18, 0.68)',
            }}>
            <Headphones size={isGrid ? 10 : 12} color={colors.accent} />
            <AppText
              variant="caption"
              font="sans-semibold"
              style={{ fontSize: isGrid ? 10 : 11, color: '#FFFFFF' }}>
              {t('home.audio')}
            </AppText>
          </View>
        ) : null}
      </Transition.Boundary>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: isGrid ? 10 : 14,
          paddingVertical: isGrid ? 10 : 13,
        }}>
        {!isGrid ? (
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(255, 255, 255, 0.09)',
              marginRight: 11,
            }}>
            <AppText
              variant="caption"
              font="sans-semibold"
              style={{ color: colors.accent, fontSize: 13 }}>
              {initial}
            </AppText>
          </View>
        ) : null}

        <View style={{ flex: 1, minWidth: 0 }}>
          <AppText
            variant="subtitle"
            font="sans-semibold"
            numberOfLines={2}
            style={{
              color: '#FFFFFF',
              fontSize: isGrid ? 13.5 : 15.5,
            }}>
            {story.title}
          </AppText>
          <AppText
            variant="caption"
            tone="muted"
            numberOfLines={1}
            style={{ marginTop: 3, fontSize: isGrid ? 11 : 12 }}>
            {story.author} · {story.minutes} min
          </AppText>
        </View>

        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={saved ? t('saved.removeFavorite') : t('saved.saveStory')}
          accessibilityState={{ selected: saved }}
          scaleTo={0.82}
          haptic="select"
          hitSlop={10}
          onPress={() => toggleFavorite(story.slug)}
          style={{
            width: isGrid ? 30 : 36,
            height: isGrid ? 30 : 36,
            borderRadius: 999,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: saved ? colors.accentGlow : 'rgba(255, 255, 255, 0.07)',
            marginLeft: 8,
          }}>
          <Heart
            size={isGrid ? 14 : 18}
            color={saved ? colors.accent : colors.muted}
            fill={saved ? colors.accent : 'transparent'}
            strokeWidth={saved ? 2.1 : 1.8}
          />
        </PressableScale>
      </View>
    </PressableScale>
  );
});
