import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '../constants/theme';

const labels = {
  draft: 'Draft',
  active: 'Active',
  completed: 'Completed',
  archived: 'Archived',
};

export function StatusBadge({ status }) {
  const value = status || 'draft';
  return (
    <View style={styles.badge}>
      <Text style={styles.text}>{labels[value] || value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  text: {
    color: colors.primary,
    fontSize: typography.tiny,
    fontWeight: '700',
  },
});
