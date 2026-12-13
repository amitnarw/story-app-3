import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Headphones } from 'lucide-react-native';

import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { APP_NAME } from '@/config/branding';
import { useStories } from '@/content';
import { useI18n, type Language } from '@/i18n';
import { LANGUAGES } from '@/i18n/types';
import { haptics } from '@/lib/haptics';
import { useSettings } from '@/store/settings';

export default function GetInScreen() {
  const { width } = useWindowDimensions();
  const enter = useSettings((state) => state.enter);
  const language = useSettings((state) => state.language);
  const setLanguage = useSettings((state) => state.setLanguage);
  const { t } = useI18n();
  const stories = useStories();

  const leftStory = stories[1] ?? stories[0];
  const centerStory = stories[0];
  const rightStory = stories[2] ?? stories[0];

  const cardW = Math.min(200, Math.round(width * 0.48));
  const cardH = Math.round(cardW * 1.42);
  const sideW = Math.round(cardW * 0.84);
  const sideH = Math.round(cardH * 0.88);

  const start = () => {
    haptics.tap();
    enter();
    router.replace('/home');
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#0A090D' }}>
      {/* Blurred atmospheric backdrop derived from featured story cover */}
      {centerStory ? (
        <Image
          source={centerStory.cover as any}
          style={[StyleSheet.absoluteFill as any, { opacity: 0.72 }]}
          contentFit="cover"
          blurRadius={25}
        />
      ) : null}
      <LinearGradient
        colors={['rgba(12, 10, 14, 0.38)', 'rgba(12, 10, 14, 0.76)', '#08070B']}
        locations={[0, 0.54, 1]}
        style={StyleSheet.absoluteFill}
      />

      <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, justifyContent: 'space-between' }}>
        {/* Apple Invites 3-card preview fan */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingTop: 24,
            gap: 14,
            overflow: 'hidden',
          }}>
          {leftStory ? (
            <View
              style={{
                width: sideW,
                height: sideH,
                borderRadius: 24,
                overflow: 'hidden',
                opacity: 0.65,
              }}>
              <Image source={leftStory.cover as any} style={StyleSheet.absoluteFill as any} contentFit="cover" />
              <LinearGradient
                colors={['transparent', 'rgba(8,8,12,0.88)']}
                locations={[0.45, 1]}
                style={StyleSheet.absoluteFill}
              />
              <View style={{ position: 'absolute', left: 10, right: 10, bottom: 12 }}>
                <AppText numberOfLines={2} style={{ fontSize: 13, fontWeight: '700', color: '#FFFFFF', textAlign: 'center' }}>
                  {leftStory.title}
                </AppText>
              </View>
            </View>
          ) : null}

          {centerStory ? (
            <View
              style={{
                width: cardW,
                height: cardH,
                borderRadius: 28,
                overflow: 'hidden',
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 18 },
                shadowOpacity: 0.55,
                shadowRadius: 26,
              }}>
              <Image source={centerStory.cover as any} style={StyleSheet.absoluteFill as any} contentFit="cover" />
              <LinearGradient
                colors={['rgba(0,0,0,0.08)', 'transparent', 'rgba(8,8,12,0.92)']}
                locations={[0, 0.42, 1]}
                style={StyleSheet.absoluteFill}
              />
              <View
                style={{
                  position: 'absolute',
                  top: 12,
                  left: 12,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                  paddingHorizontal: 9,
                  paddingVertical: 4,
                  borderRadius: 999,
                  backgroundColor: 'rgba(20, 20, 28, 0.58)',
                }}>
                <Headphones size={11} color="#FFFFFF" />
                <AppText style={{ fontSize: 10.5, fontWeight: '600', color: '#FFFFFF' }}>
                  {centerStory.minutes} min
                </AppText>
              </View>
              <View style={{ position: 'absolute', left: 14, right: 14, bottom: 16 }}>
                <AppText numberOfLines={2} style={{ fontSize: 18, fontWeight: '700', color: '#FFFFFF', textAlign: 'center', lineHeight: 22 }}>
                  {centerStory.title}
                </AppText>
                <AppText numberOfLines={1} style={{ fontSize: 11.5, color: 'rgba(255,255,255,0.76)', textAlign: 'center', marginTop: 4 }}>
                  {centerStory.author}
                </AppText>
              </View>
            </View>
          ) : null}

          {rightStory ? (
            <View
              style={{
                width: sideW,
                height: sideH,
                borderRadius: 24,
                overflow: 'hidden',
                opacity: 0.65,
              }}>
              <Image source={rightStory.cover as any} style={StyleSheet.absoluteFill as any} contentFit="cover" />
              <LinearGradient
                colors={['transparent', 'rgba(8,8,12,0.88)']}
                locations={[0.45, 1]}
                style={StyleSheet.absoluteFill}
              />
              <View style={{ position: 'absolute', left: 10, right: 10, bottom: 12 }}>
                <AppText numberOfLines={2} style={{ fontSize: 13, fontWeight: '700', color: '#FFFFFF', textAlign: 'center' }}>
                  {rightStory.title}
                </AppText>
              </View>
            </View>
          ) : null}
        </View>

        {/* Centered Editorial Copy + Crisp White Pill CTA */}
        <View style={{ paddingHorizontal: 28, paddingBottom: 22, alignItems: 'center' }}>
          <AppText style={{ fontSize: 13, fontWeight: '500', color: 'rgba(255,255,255,0.62)' }}>
            {t('onboarding.eyebrow')}
          </AppText>
          <AppText
            style={{
              fontSize: 31,
              fontWeight: '700',
              color: '#FFFFFF',
              textAlign: 'center',
              marginTop: 6,
              lineHeight: 37,
              letterSpacing: -0.4,
            }}>
            {APP_NAME}
          </AppText>
          <AppText
            style={{
              fontSize: 14.5,
              color: 'rgba(255,255,255,0.68)',
              textAlign: 'center',
              marginTop: 10,
              lineHeight: 21,
              maxWidth: 300,
            }}>
            {t('onboarding.tagline')}
          </AppText>

          {/* Compact Glass Language Pills */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              marginTop: 20,
              padding: 4,
              borderRadius: 999,
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
            }}>
            {LANGUAGES.map((item) => {
              const active = language === item.value;
              return (
                <PressableScale
                  key={item.value}
                  scaleTo={0.95}
                  onPress={() => {
                    haptics.tap();
                    setLanguage(item.value as Language);
                  }}
                  style={{
                    paddingHorizontal: 14,
                    paddingVertical: 7,
                    borderRadius: 999,
                    backgroundColor: active ? 'rgba(255, 255, 255, 0.22)' : 'transparent',
                  }}>
                  <AppText
                    style={{
                      fontSize: 12.5,
                      fontWeight: active ? '700' : '500',
                      color: active ? '#FFFFFF' : 'rgba(255,255,255,0.65)',
                    }}>
                    {item.label}
                  </AppText>
                </PressableScale>
              );
            })}
          </View>

          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={t('onboarding.getStarted')}
            scaleTo={0.97}
            onPress={start}
            style={{
              marginTop: 22,
              minWidth: 210,
              height: 52,
              paddingHorizontal: 32,
              borderRadius: 999,
              backgroundColor: '#FFFFFF',
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 10 },
              shadowOpacity: 0.35,
              shadowRadius: 20,
            }}>
            <AppText style={{ fontSize: 15.5, fontWeight: '700', color: '#09090D' }}>
              {t('onboarding.getStarted')}
            </AppText>
          </PressableScale>

          <AppText style={{ fontSize: 11, color: 'rgba(255,255,255,0.42)', textAlign: 'center', marginTop: 14 }}>
            {t('onboarding.caption')}
          </AppText>
        </View>
      </SafeAreaView>
    </View>
  );
}
