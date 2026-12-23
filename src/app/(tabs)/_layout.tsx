import { Ionicons } from '@expo/vector-icons';
import { Redirect, Tabs, useRouter, type Href } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/context/AuthContext';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const TAB_CONFIG: Record<string, { icon: IconName; href: Href }> = {
  index: { icon: 'home-outline', href: '/' },
  add: { icon: 'add-outline', href: '/add' },
  history: { icon: 'stats-chart-outline', href: '/history' },
  profile: { icon: 'settings-outline', href: '/profile' },
};

export default function AppTabsLayout() {
  const { user, loading } = useAuth();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  if (loading) {
    return (
      <View className="loading-screen">
        <ActivityIndicator size="large" color="#E87654" />
      </View>
    );
  }

  if (!user) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: '#FDF9EC' },
        headerShadowVisible: false,
        headerTitleStyle: { fontFamily: 'PlusJakartaSans_700Bold', color: '#0D1128' },
      }}
      tabBar={({ state }) => (
        <View
          className="floating-tab-bar"
          style={{ bottom: Math.max(insets.bottom + 12, 24) }}
        >
          {state.routes.map((route, index) => {
            const focused = state.index === index;
            const tab = TAB_CONFIG[route.name];
            if (!tab) return null;
            return (
              <Pressable
                key={route.key}
                onPress={() => router.navigate(tab.href)}
                className={focused ? 'tab-pill-active' : 'tab-pill'}
              >
                <Ionicons name={tab.icon} size={24} color="#FFFFFF" />
              </Pressable>
            );
          })}
        </View>
      )}
    >
      <Tabs.Screen name="index" options={{ title: 'Overview', headerShown: false }} />
      <Tabs.Screen name="add" options={{ title: 'Add', headerTitle: 'Add Expense' }} />
      <Tabs.Screen name="history" options={{ title: 'History' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
