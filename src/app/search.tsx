import { useMemo, useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { ChevronLeft, Search as SearchIcon, X } from 'lucide-react-native';

import { AdSlot } from '@/components/ads/AdSlot';
import { StoryCard } from '@/components/stories/StoryCard';
import { AppText } from '@/components/ui/app-text';
import { GlassSurface } from '@/components/ui/glass-surface';
import { IconButton } from '@/components/ui/icon-button';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Screen } from '@/components/ui/screen';
import { buildStories, useStories, type Story } from '@/content';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';

function matchesQuery(story: Story, english: Story | undefined, query: string) {
  const candidates: Pick<Story, 'title' | 'author' | 'tags' | 'summary'>[] = [story];
  if (english && english !== story) candidates.push(english);
  return candidates.some((text) => {
    const matchTitle = text.title.toLowerCase().includes(query);
    const matchAuthor = text.author.toLowerCase().includes(query);
    const matchTags = text.tags.some((tag) => tag.toLowerCase().includes(query));
    const matchSummary = text.summary.toLowerCase().includes(query);
    return matchTitle || matchAuthor || matchTags || matchSummary;
  });
}

export default function SearchScreen() {
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const { t } = useI18n();
  const stories = useStories();

  const englishStories = useMemo(() => buildStories('en'), []);
  const englishBySlug = useMemo(
    () => new Map(englishStories.map((story) => [story.slug, story])),
    [englishStories],
  );

  const trimmed = query.trim().toLowerCase();

  const matchingStories = useMemo<Story[]>(() => {
    if (!trimmed) return [];
    return stories.filter(
      (story) => matchesQuery(story, englishBySlug.get(story.slug), trimmed),
    );
  }, [trimmed, stories, englishBySlug]);

  const hasSearched = trimmed.length > 0;
  const hasResults = matchingStories.length > 0;

  return (
    <Screen edges={['top', 'bottom']} className="flex-1">
      <View className="px-5 pb-3 pt-2">
        <View className="flex-row items-center gap-3">
          <IconButton
            icon={ChevronLeft}
            label={t('common.back')}
            onPress={() => {
              if (router.canGoBack()) router.back();
              else router.replace('/home');
            }}
          />
          <GlassSurface
            liveBlur
            borderRadius={999}
            intensity={58}
            tintOpacity={0.82}
            style={{ flex: 1 }}
            contentStyle={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 14,
              paddingVertical: 8,
            }}>
            <SearchIcon size={18} color={colors.muted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={t('search.placeholder')}
              placeholderTextColor={colors.muted}
              autoFocus
              returnKeyType="search"
              clearButtonMode="while-editing"
              style={{
                flex: 1,
                marginLeft: 8,
                fontSize: 15,
                color: colors.ink,
                paddingVertical: 0,
              }}
            />
            {query.length > 0 ? (
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel={t('search.clear')}
                scaleTo={0.9}
                onPress={() => setQuery('')}
                className="p-1">
                <X size={16} color={colors.muted} />
              </PressableScale>
            ) : null}
          </GlassSurface>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 18,
          paddingTop: 8,
          paddingBottom: 60,
          flexGrow: 1,
          justifyContent: !hasSearched || !hasResults ? 'center' : undefined,
        }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}>
        {!hasSearched ? (
          <View className="items-center justify-center px-7 pb-16">
            <GlassSurface
              borderRadius={32}
              tintOpacity={0.72}
              style={{ width: 64, height: 64, marginBottom: 16 }}
              contentStyle={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
              <SearchIcon size={26} color={colors.muted} strokeWidth={1.6} />
            </GlassSurface>
            <AppText variant="headline" style={{ textAlign: 'center' }}>
              {t('search.title')}
            </AppText>
            <AppText
              variant="body"
              tone="muted"
              style={{ textAlign: 'center', marginTop: 8, maxWidth: 280 }}>
              {t('search.hint')}
            </AppText>
          </View>
        ) : null}

        {hasSearched && !hasResults ? (
          <View className="items-center justify-center px-7 pb-16">
            <GlassSurface
              borderRadius={32}
              tintOpacity={0.72}
              style={{ width: 64, height: 64, marginBottom: 16 }}
              contentStyle={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
              <SearchIcon size={26} color={colors.muted} strokeWidth={1.6} />
            </GlassSurface>
            <AppText variant="headline" style={{ textAlign: 'center' }}>
              {t('search.noMatches')}
            </AppText>
            <AppText
              variant="body"
              tone="muted"
              style={{ textAlign: 'center', marginTop: 8, maxWidth: 280 }}>
              {t('search.noMatchesBody', { query })}
            </AppText>
          </View>
        ) : null}

        {hasSearched && matchingStories.length > 0 ? (
          <View>
            <AppText variant="label" className="mb-3">
              {t('search.results', { count: matchingStories.length })}
            </AppText>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {matchingStories.map((story, index) => (
                <View key={story.slug} style={{ width: '48%' }}>
                  <StoryCard story={story} index={index} boundPrefix="search" variant="grid" />
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>

      <View className="items-center pb-2 pt-1 bg-transparent">
        <AdSlot variant="dock" />
      </View>
    </Screen>
  );
}
