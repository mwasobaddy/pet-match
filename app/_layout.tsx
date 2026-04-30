import { router, Stack } from 'expo-router';
import "../global.css";

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuthStore } from '@/store/auth.store';
import { TabBarProvider } from '@/hooks/use-tab-bar';
import React, { useEffect, useState } from 'react';

export const unstable_settings = {
  anchor: '(tabs)',
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1,
    },
  },
});

export default function RootLayout() {
  const colorScheme = useColorScheme();

return (
  <QueryClientProvider client={queryClient}>
  <TabBarProvider>
    <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="profile/edit" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="profile/pets" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="profile/change-email" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="profile/change-phone" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="(terms&conditions)/terms" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="(terms&conditions)/privacy" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="welcome" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="subscription" options={{ headerShown: false, presentation: 'modal' }} />
        <Stack.Screen name="credits" options={{ headerShown: false, presentation: 'modal' }} />
        {/* <Stack.Screen name="(tabs)/more" options={{ headerShown: false, presentation: 'modal' }} /> */}
        <Stack.Screen name="help" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="preferences/index" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="comments" options={{ headerShown: false, animation: 'slide_from_bottom' }} />
<Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
  </Stack>
  <NavigationGuard />
  </TabBarProvider>
  </QueryClientProvider>
  );
}

function NavigationGuard() {
  const { hydrate, isHydrated, user, hasCompletedOnboarding } = useAuthStore();
  const [ready, setReady] = useState(false);
  const [navigated, setNavigated] = useState(false);

  useEffect(() => {
    hydrate().then(() => {
      setReady(true);
    });
  }, []);

  useEffect(() => {
    // Only navigate once when fully ready
    if (!ready || !isHydrated || navigated) return;

    const route = !user
      ? "/welcome"
      : !hasCompletedOnboarding
        ? "/onboarding/name"
        : "/(tabs)";

    setNavigated(true);
    // Use setTimeout to ensure navigation happens after mount
    setTimeout(() => {
      router.replace(route as any);
    }, 100);
  }, [ready, isHydrated, user, hasCompletedOnboarding, navigated]);

  return null;
}
