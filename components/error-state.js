import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '../constants/theme';
import { Button } from './button';

export function ErrorState({ title = 'Could not load data', message, onRetry }) {
  return (
    <View style={styles.wrap}>
      <Text selectable style={styles.title}>{title}</Text>
      {message ? <Text selectable style={styles.message}>{message}</Text> : null}
      {onRetry ? <Button title="Try again" variant="secondary" onPress={onRetry} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.md,
    padding: spacing.xl,
  },
  title: {
    color: colors.text,
    fontSize: typography.subtitle,
    fontWeight: '700',
  },
  message: {
    color: colors.textMuted,
    fontSize: typography.body,
    lineHeight: 22,
  },
});
