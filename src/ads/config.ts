import Constants from 'expo-constants';

export interface AdConfig {
  provider: 'mock' | 'admob' | 'webview';
  testMode: boolean;
  zones: {
    appOpen: string;
    interstitial: string;
    banner: string;
    native: string;
    rewarded: string;
  };
  interstitialCapPerSession: number;
  interstitialOnFirstOpen: boolean;
}

// AdMob mediation ad unit IDs
const defaults: AdConfig = {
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
};

const extra = (Constants.expoConfig?.extra?.ads ?? {}) as Partial<AdConfig> & {
  zones?: Partial<AdConfig['zones']>;
};

export const adConfig: AdConfig = {
  ...defaults,
  ...extra,
  zones: {
    ...defaults.zones,
    ...(extra.zones ?? {}),
  },
};
