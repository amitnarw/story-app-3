import { useState, useMemo } from 'react';
import { FlatList, View, StyleSheet, Pressable } from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { Headphones, Play, Sparkles, Clock, Bookmark, BookmarkCheck } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStories, type Story } from '@/content';
import { useI18n } from '@/i18n';
import { useLibrary, useIsFavorite } from '@/store/library';
import { useTheme } from '@/theme/ThemeProvider';
import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { haptics } from '@/lib/haptics';

function AudioCard({ story, index }: { story: Story; index: number }) {
  const { colors, isDark } = useTheme();
  const saved = useIsFavorite(story.slug);
  const toggleFavorite = useLibrary((state) => state.toggleFavorite);

  return (
    <PressableScale
      scaleTo={0.97}
      onPress={() => {
        haptics.selection();
        router.push({ pathname: '/story/[slug]', params: { slug: story.slug } });
      }}
      className="mb-4 w-full">
      <View
        style={{
          borderRadius: 20,
          backgroundColor: colors.surface,
          padding: 14,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 14,
          shadowColor: isDark ? '#000' : '#6366F1',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: isDark ? 0.4 : 0.08,
          shadowRadius: 10,
          elevation: 4,
        }}>
        {/* Cover Art with Play Overlay */}
        <View style={{ width: 88, height: 88, borderRadius: 16, overflow: 'hidden', position: 'relative' }}>
          <Image
            source={story.cardCover as any}
            style={StyleSheet.absoluteFill as any}
            contentFit="cover"
          />
          <View
            style={{
              ...StyleSheet.absoluteFill,
              backgroundColor: 'rgba(0, 0, 0, 0.35)',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: 'rgba(99, 102, 241, 0.9)',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <Play size={16} color="#FFFFFF" fill="#FFFFFF" style={{ marginLeft: 2 }} />
            </View>
          </View>
        </View>

        {/* Details */}
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
                backgroundColor: isDark ? 'rgba(99, 102, 241, 0.20)' : 'rgba(79, 70, 229, 0.12)',
                paddingHorizontal: 8,
                paddingVertical: 3,
                borderRadius: 99,
              }}>
              <Headphones size={11} color={isDark ? '#A5B4FC' : '#4F46E5'} />
              <AppText
                style={{
                  fontSize: 10,
                  fontWeight: '700',
                  color: isDark ? '#A5B4FC' : '#4F46E5',
                  textTransform: 'uppercase',
                }}>
                Audiobook
              </AppText>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
              <Clock size={11} color={colors.muted} />
              <AppText style={{ fontSize: 11, color: colors.muted }}>
                {`${story.minutes} min`}
              </AppText>
            </View>
          </View>

          <AppText
            numberOfLines={2}
            style={{
              fontSize: 15,
              fontWeight: '700',
              color: colors.ink,
              lineHeight: 20,
              marginBottom: 4,
            }}>
            {story.title}
          </AppText>

          <AppText numberOfLines={1} style={{ fontSize: 12, color: colors.inkSoft }}>
            {story.summary}
          </AppText>
        </View>

        {/* Bookmark Action */}
        <Pressable
          hitSlop={10}
          onPress={() => {
            haptics.selection();
            toggleFavorite(story.slug);
          }}
          style={{ padding: 6 }}>
          {saved ? (
            <BookmarkCheck size={20} color="#F43F5E" />
          ) : (
            <Bookmark size={20} color={colors.muted} />
          )}
        </Pressable>
      </View>
    </PressableScale>
  );
}

export function AudioScreen() {
  const { colors, isDark } = useTheme();
  const allStories = useStories();
  const insets = useSafeAreaInsets();

  const audioStories = useMemo(
    () => allStories.filter((s) => Boolean(s.audio)),
    [allStories],
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.paper, paddingTop: Math.max(insets.top, 12) }}>
      {/* Header Banner */}
      <View style={{ paddingHorizontal: 20, marginBottom: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: 'rgba(99, 102, 241, 0.2)',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Headphones size={18} color={isDark ? '#A5B4FC' : '#4F46E5'} />
          </View>
          <AppText style={{ fontSize: 12, fontWeight: '800', color: isDark ? '#A5B4FC' : '#4F46E5', textTransform: 'uppercase', letterSpacing: 1 }}>
            Audio Narratives
          </AppText>
        </View>

        <AppText style={{ fontSize: 26, fontWeight: '800', color: colors.ink, letterSpacing: -0.5 }}>
          Audio Hub
        </AppText>
        <AppText style={{ fontSize: 13, color: colors.muted, marginTop: 2 }}>
          {audioStories.length} fully narrated voice stories · M4A High Fidelity
        </AppText>
      </View>

      {/* Story List */}
      <FlatList
        data={audioStories}
        keyExtractor={(item) => item.slug}
        renderItem={({ item, index }) => <AudioCard story={item} index={index} />}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: 120,
        }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}
