import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { getExpenses } from '@/lib/storage';

export default function ProfileScreen() {
  const { user, logout, deleteAccount } = useAuth();
  const [expenseCount, setExpenseCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      if (user) {
        getExpenses(user.id).then((list) => setExpenseCount(list.length));
      }
    }, [user])
  );

  function confirmDelete() {
    const message =
      'This permanently removes your account and all your expenses from this device.';

    if (Platform.OS === 'web') {
      if (window.confirm(`Delete account?\n\n${message}`)) {
        deleteAccount();
      }
      return;
    }

    Alert.alert('Delete account?', message, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: deleteAccount },
    ]);
  }

  if (!user) return null;

  return (
    <ScrollView className="screen" contentContainerClassName="screen-content">
      <View className="profile-card">
        <View className="avatar">
          <Text className="avatar-text">{user.firstName?.[0]?.toUpperCase() ?? '?'}</Text>
        </View>
        <Text className="profile-name">
          {[user.firstName, user.lastName].filter(Boolean).join(' ') || 'User'}
        </Text>
        <Text className="profile-email">
          {user.email}
          
        </Text>
      </View>

      <View className="info-card">
        <View className="info-row">
          <Text className="info-label">Total expenses</Text>
          <Text className="info-value">{expenseCount}</Text>
        </View>
        <View className="info-divider" />
        
      </View>

      <Pressable className="logout-button" onPress={logout}>
        <Text className="logout-text">Log Out</Text>
      </Pressable>

      <Pressable className="delete-button" onPress={confirmDelete}>
        <Text className="delete-text">Delete Account</Text>
      </Pressable>
    </ScrollView>
  );
}
