import { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';

import { LoadingState } from '../components/loading-state';
import { colors } from '../constants/theme';
import { useAuth } from '../hooks/use-auth';

export default function Index() {
  const router = useRouter();
  const { isBootstrapping, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isBootstrapping) return;
    router.replace(isAuthenticated ? '/(app)/notes' : '/(auth)/login');
  }, [isAuthenticated, isBootstrapping, router]);

  return (
    <View style={styles.container}>
      <LoadingState message="Opening Jotter" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
