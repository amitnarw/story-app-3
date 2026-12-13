import * as SystemUI from 'expo-system-ui';
import { VariableContextProvider } from 'nativewind';
import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { Appearance } from 'react-native';

import { cssVariablesFor, darkPalette, type Palette, type Scheme } from './tokens';

type ThemeValue = {
  scheme: Scheme;
  colors: Palette;
  isDark: true;
};

const ThemeContext = createContext<ThemeValue | null>(null);

/**
 * Dark-mode-only iOS glass theme provider.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const colors = darkPalette;

  useEffect(() => {
    Appearance.setColorScheme('dark');
    SystemUI.setBackgroundColorAsync(colors.paper).catch(() => {});
  }, [colors.paper]);

  const variables = useMemo(() => cssVariablesFor('dark'), []);
  const value = useMemo<ThemeValue>(
    () => ({ scheme: 'dark', colors, isDark: true }),
    [colors],
  );

  return (
    <ThemeContext.Provider value={value}>
      <VariableContextProvider value={variables}>{children}</VariableContextProvider>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) {
    throw new Error('useTheme must be used inside <ThemeProvider>');
  }
  return value;
}
