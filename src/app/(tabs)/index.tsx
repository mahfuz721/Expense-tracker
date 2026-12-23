import { Link, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/context/AuthContext';
import { CATEGORIES, CATEGORY_META } from '@/lib/schemas';
import { getExpenses, type Expense } from '@/lib/storage';

export default function OverviewScreen() {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);

  useFocusEffect(
    useCallback(() => {
      if (user) {
        getExpenses(user.id).then(setExpenses);
      }
    }, [user])
  );

  const now = new Date();
  const monthName = now.toLocaleString('default', { month: 'long' });
  const dateBadge = `${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getFullYear()).slice(-2)}`;

  const monthly = expenses.filter((e) => {
    const d = new Date(e.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const total = monthly.reduce((sum, e) => sum + e.amount, 0);

  const byCategory = CATEGORIES.map((category) => {
    const items = monthly.filter((e) => e.category === category);
    return {
      category,
      amount: items.reduce((sum, e) => sum + e.amount, 0),
      count: items.length,
    };
  })
    .filter((row) => row.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  return (
    <SafeAreaView className="screen" edges={['top']}>
      <ScrollView
        className="screen"
        contentContainerClassName="screen-content"
        showsVerticalScrollIndicator={false}
      >
        {/* Top User Header */}
        <View className="home-header">
          <View className="home-user">
            <View className="home-avatar">
              <Text className="home-avatar-text">
                {user?.firstName?.[0]?.toUpperCase() ?? '?'}
              </Text>
            </View>
            <Text className="home-username">{user?.firstName || 'Welcome'}</Text>
          </View>
        </View>

        {/* Coral Hero Spend Card */}
        <View className="balance-card">
          <Text className="balance-label">Spent in {monthName}</Text>
          <View className="balance-row">
            <Text className="balance-amount">৳{total.toLocaleString()}</Text>
            <Text className="balance-date">{dateBadge}</Text>
          </View>
        </View>

        {/* By Category Horizontal Cards */}
        <View className="section-header">
          <Text className="section-title">By Category</Text>
          <Link href="/history" asChild>
            <Pressable className="view-all-btn">
              <Text className="view-all-text">View All</Text>
            </Pressable>
          </Link>
        </View>

        {byCategory.length === 0 ? (
          <View className="card">
            <Text className="empty-text">No expenses this month yet. Tap + to add one.</Text>
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="cat-scroll-content"
          >
            {byCategory.map(({ category, amount, count }) => (
              <View key={category} className="cat-card">
                <View className="cat-card-top">
                  <View className="cat-circle">
                    <Text className="cat-emoji">{CATEGORY_META[category].emoji}</Text>
                  </View>
                  <View className="flex-1">
                    <Text className="cat-amount" numberOfLines={1}>
                      ৳{amount.toLocaleString()}
                    </Text>
                    <Text className="cat-sub">
                      {count} {count === 1 ? 'item' : 'items'}
                    </Text>
                  </View>
                </View>
                <Text className="cat-name">{category}</Text>
              </View>
            ))}
          </ScrollView>
        )}

        {/* Recent Expenses Mustard Cards */}
        <View className="section-header">
          <Text className="section-title">Recent Expenses</Text>
          <Link href="/history" asChild>
            <Pressable className="view-all-btn">
              <Text className="view-all-text">View All</Text>
            </Pressable>
          </Link>
        </View>

        {expenses.length === 0 ? (
          <View className="card">
            <Text className="empty-text">No recent expenses yet.</Text>
          </View>
        ) : (
          <View className="recent-list">
            {expenses.slice(0, 4).map((item) => {
              const meta = CATEGORY_META[item.category];
              const dateLabel = new Date(item.date).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
              });
              return (
                <View
                  key={item.id}
                  className="recent-card"
                  style={{ backgroundColor: meta.cardBg }}
                >
                  <View className="recent-icon-box">
                    <Text className="recent-emoji">{meta.emoji}</Text>
                  </View>
                  <View className="recent-info">
                    <Text className="recent-note" numberOfLines={1}>
                      {item.note || item.category}
                    </Text>
                    <Text className="recent-meta">{item.category}</Text>
                  </View>
                  <View className="recent-right">
                    <Text className="recent-amount">৳{item.amount.toLocaleString()}</Text>
                    <Text className="recent-date">{dateLabel}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
