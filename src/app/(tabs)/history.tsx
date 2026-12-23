import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, ScrollView, Text, View } from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { CATEGORIES, CATEGORY_META, type Category } from '@/lib/schemas';
import { deleteExpense, getExpenses, type Expense } from '@/lib/storage';

type Filter = 'All' | Category;

export default function HistoryScreen() {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filter, setFilter] = useState<Filter>('All');

  useFocusEffect(
    useCallback(() => {
      if (user) {
        getExpenses(user.id).then(setExpenses);
      }
    }, [user])
  );

  async function handleDelete(id: string) {
    if (!user) return;
    const updated = await deleteExpense(user.id, id);
    setExpenses(updated);
  }

  const visible =
    filter === 'All' ? expenses : expenses.filter((e) => e.category === filter);

  return (
    <View className="screen">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="filter-bar"
        contentContainerClassName="filter-content"
      >
        {(['All', ...CATEGORIES] as Filter[]).map((item) => {
          const active = filter === item;
          return (
            <Pressable
              key={item}
              className={`pill ${active ? 'pill-active' : ''}`}
              onPress={() => setFilter(item)}
            >
              <Text className={`pill-text ${active ? 'pill-text-active' : ''}`}>{item}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <FlatList
        data={visible}
        keyExtractor={(item) => item.id}
        contentContainerClassName="history-list"
        ListEmptyComponent={<Text className="history-empty">No expenses yet</Text>}
        renderItem={({ item }) => {
          const meta = CATEGORY_META[item.category];
          const dateLabel = new Date(item.date).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
          });
          return (
            <View className="history-row">
              <View className="history-icon-box" style={{ backgroundColor: `${meta.color}22` }}>
                <Text className="history-icon">{meta.emoji}</Text>
              </View>
              <View className="history-info">
                <Text className="history-note" numberOfLines={1}>
                  {item.note || item.category}
                </Text>
                <Text className="history-meta">
                  {item.category} · {dateLabel}
                </Text>
              </View>
              <Text className="history-amount">-৳{item.amount.toLocaleString()}</Text>
              <Pressable onPress={() => handleDelete(item.id)} hitSlop={8}>
                <Text className="history-delete">🗑</Text>
              </Pressable>
            </View>
          );
        }}
      />
    </View>
  );
}
