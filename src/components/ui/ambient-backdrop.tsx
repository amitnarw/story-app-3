import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

/**
 * Lightweight dark obsidian ambient gradient backdrop for iOS glass surfaces.
 */
export function AmbientBackdrop() {
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: '#050508' }]} pointerEvents="none">
      <LinearGradient
        colors={['#0B0912', '#120E19', '#07070B', '#050508']}
        locations={[0, 0.35, 0.72, 1]}
        start={{ x: 0.15, y: 0 }}
        end={{ x: 0.85, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}
