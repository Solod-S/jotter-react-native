import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '../../components/button';
import { colors, spacing, typography } from '../../constants/theme';
import { useAuth } from '../../hooks/use-auth';
import { getApiUrl } from '../../lib/api/client';

export default function SettingsScreen() {
  const { user, isAuthenticated, logout } = useAuth();
  let apiUrl = '';

  try {
    apiUrl = getApiUrl();
  } catch (error) {
    apiUrl = error.message;
  }

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
      <View style={styles.section}>
        <Text style={styles.label}>API URL</Text>
        <Text selectable style={styles.value}>{apiUrl}</Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.label}>Session</Text>
        <Text style={styles.value}>
          {isAuthenticated ? `Signed in${user?.username ? ` as ${user.username}` : ''}` : 'Not signed in'}
        </Text>
      </View>
      <Button title="Logout" variant="danger" onPress={logout} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
    padding: spacing.lg,
    backgroundColor: colors.background,
  },
  section: {
    gap: spacing.sm,
  },
  label: {
    color: colors.text,
    fontSize: typography.small,
    fontWeight: '800',
  },
  value: {
    color: colors.textMuted,
    fontSize: typography.body,
    lineHeight: 22,
  },
});
