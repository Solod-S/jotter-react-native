import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '../constants/theme';

export function LoadingState({ message = 'Loading' }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.line} />
      <View style={[styles.line, styles.short]} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.md,
    padding: spacing.lg,
  },
  line: {
    height: 12,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMuted,
  },
  short: {
    width: '68%',
  },
  text: {
    color: colors.textMuted,
    fontSize: typography.small,
  },
});
