import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Tabs, router, usePathname, useRootNavigationState } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Home, BookOpen, Bookmark, Settings as SettingsIcon, GraduationCap } from 'lucide-react-native';
import { AppProvider, useApp } from '../context/AppContext';
import { CustomTabBar } from '../components/common/CustomTabBar';

function TabLayout() {
  const { themeColors, isDark, isEn, isLoading, hasCompletedOnboarding } = useApp();
  const pathname = usePathname();
  const rootNavigationState = useRootNavigationState();
  const isNavReady = Boolean(rootNavigationState?.key);

  useEffect(() => {
    if (isLoading || !isNavReady) return;
    if (!hasCompletedOnboarding && pathname !== '/onboarding') {
      router.replace('/onboarding');
    }
  }, [isLoading, isNavReady, hasCompletedOnboarding, pathname]);

  const shouldMaskContent =
    isLoading || (!hasCompletedOnboarding && pathname !== '/onboarding');

  return (
    <View style={[styles.container, { backgroundColor: themeColors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Tabs
        backBehavior="history"
        tabBar={(props) => <CustomTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: themeColors.primary,
          tabBarInactiveTintColor: themeColors.textSecondary,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: isEn ? 'Home' : 'Accueil',
            tabBarIcon: ({ color, size }) => <Home size={size || 22} color={color} />,
          }}
        />
        <Tabs.Screen
          name="grammar/index"
          options={{
            title: isEn ? 'Grammar' : 'Grammaire',
            tabBarIcon: ({ color, size }) => <GraduationCap size={size || 22} color={color} />,
          }}
        />
        <Tabs.Screen
          name="phrases/index"
          options={{
            title: isEn ? 'Practice' : 'Pratique',
            tabBarIcon: ({ color, size }) => <BookOpen size={size || 22} color={color} />,
          }}
        />
        <Tabs.Screen
          name="favorites/index"
          options={{
            title: isEn ? 'Favorites' : 'Favoris',
            tabBarIcon: ({ color, size }) => <Bookmark size={size || 22} color={color} />,
          }}
        />
        <Tabs.Screen
          name="settings/index"
          options={{
            title: isEn ? 'Settings' : 'Options',
            tabBarIcon: ({ color, size }) => <SettingsIcon size={size || 22} color={color} />,
          }}
        />
        <Tabs.Screen name="flashcards/index" />
        <Tabs.Screen name="quiz/index" />
        <Tabs.Screen name="grammar/[id]" />
        <Tabs.Screen name="vocabulary/index" />
        <Tabs.Screen name="reader/index" />
        <Tabs.Screen name="onboarding/index" />
      </Tabs>
      {shouldMaskContent && (
        <View
          pointerEvents="auto"
          style={[
            StyleSheet.absoluteFill,
            styles.mask,
            { backgroundColor: themeColors.background },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  mask: {
    zIndex: 999,
  },
});

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <TabLayout />
      </AppProvider>
    </SafeAreaProvider>
  );
}
