import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Button } from '../../components/button';
import { TextField } from '../../components/text-field';
import { colors, spacing, typography } from '../../constants/theme';
import { register } from '../../lib/api/auth';
import { useAuth } from '../../hooks/use-auth';

export default function RegisterScreen() {
  const router = useRouter();
  const { saveSession } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit() {
    setError('');
    if (password !== password2) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const response = await register(username.trim(), password, password2);
      await saveSession(response, response.user || { username: username.trim() });
      router.replace('/(app)/notes');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.content}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Create account</Text>
        <Text style={styles.subtitle}>Start a private Jotter workspace.</Text>
      </View>
      <TextField
        label="Username"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
        autoCorrect={false}
      />
      <TextField label="Password" value={password} onChangeText={setPassword} secureTextEntry />
      <TextField
        label="Confirm password"
        value={password2}
        onChangeText={setPassword2}
        secureTextEntry
      />
      {error ? <Text selectable style={styles.error}>{error}</Text> : null}
      <Button
        title="Register"
        loading={loading}
        disabled={!username.trim() || !password || !password2}
        onPress={submit}
      />
      <Pressable onPress={() => router.back()} style={styles.linkButton}>
        <Text style={styles.link}>Back to login</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: spacing.lg,
    padding: spacing.xl,
    backgroundColor: colors.background,
  },
  header: {
    gap: spacing.sm,
  },
  title: {
    color: colors.text,
    fontSize: typography.title,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: typography.body,
  },
  error: {
    color: colors.danger,
    fontSize: typography.small,
  },
  linkButton: {
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  link: {
    color: colors.teal,
    fontSize: typography.body,
    fontWeight: '700',
  },
});
