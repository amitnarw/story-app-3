import type { ExpoConfig } from 'expo/config';

const config: ExpoConfig = {
  name: 'Love Story: Hindi Love Stories',
  slug: 'love-story-hindi-love-stories',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'lovestory3',
  userInterfaceStyle: 'dark',
  backgroundColor: '#050508',
  platforms: ['ios', 'android'],
  ios: {
    icon: './assets/images/icon.png',
    supportsTablet: true,
  },
  android: {
    versionCode: 1,
    adaptiveIcon: {
      backgroundColor: '#E4D9CE',
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundImage: './assets/images/android-icon-background.png',
    },
    predictiveBackGestureEnabled: false,
    package: 'romantic_story_app.hindi_story_book.romantic_stories_app.romantic_story_app_in_hindi.romantic_stories_in_english_frees',
  },
  web: {
    output: 'single',
    favicon: './assets/images/favicon.png',
  },
  plugins: [
    'expo-router',
    './plugins/with-release-build',
    [
      'expo-splash-screen',
      {
        backgroundColor: '#050508',
        imageWidth: 96,
        dark: {
          backgroundColor: '#050508',
        },
      },
    ],
    [
      'react-native-google-mobile-ads',
      {
        androidAppId: 'ca-app-pub-9461789746935863~1964091816',
        iosAppId: 'ca-app-pub-3940256099942544~1444665636',
      },
    ],
    [
      '@react-native-google-mobile-ads/facebook',
      {
        skAdNetworkItems: ['v9wttpbfk9.skadnetwork', 'n38lu8286q.skadnetwork'],
      },
    ],
    './plugins/with-disable-native-ad-validator',
    'expo-tracking-transparency',
    [
      'expo-audio',
      {
        // Playback only: never ask for the microphone.
        microphonePermission: false,
        recordAudioAndroid: false,
        enableBackgroundRecording: false,
        // In-app listening only; no foreground service or notification.
        enableBackgroundPlayback: false,
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  extra: {
    ads: {
      provider: 'admob',
      testMode: false,
      zones: {
        appOpen: 'ca-app-pub-9461789746935863/2518625589',
        interstitial: 'ca-app-pub-9461789746935863/5604239330',
        banner: 'ca-app-pub-9461789746935863/1856566015',
        native: 'ca-app-pub-9461789746935863/3536209697',
        rewarded: 'ca-app-pub-9461789746935863/8541124366',
      },
      interstitialCapPerSession: 3,
      interstitialOnFirstOpen: false,
    },
  },
};

export default config;
