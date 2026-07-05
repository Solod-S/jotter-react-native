import { Redirect, Stack } from 'expo-router';

import { useAuth } from '../../hooks/use-auth';

export default function AppLayout() {
  const { isBootstrapping, isAuthenticated } = useAuth();

  if (!isBootstrapping && !isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Stack screenOptions={{ headerShadowVisible: false }}>
      <Stack.Screen name="notes/index" options={{ title: 'Notes' }} />
      <Stack.Screen name="notes/new" options={{ title: 'New note' }} />
      <Stack.Screen name="notes/[id]" options={{ title: 'Note' }} />
      <Stack.Screen name="categories" options={{ title: 'Categories' }} />
      <Stack.Screen name="tags" options={{ title: 'Tags' }} />
      <Stack.Screen name="settings" options={{ title: 'Settings' }} />
    </Stack>
  );
}
