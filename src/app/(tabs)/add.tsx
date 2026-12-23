import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { z } from 'zod';
import { useAuth } from '@/context/AuthContext';
import { CATEGORIES, CATEGORY_META } from '@/lib/schemas';
import { addExpense } from '@/lib/storage';

const schema = z.object({
  amount: z
    .string()
    .trim()
    .min(1, 'Amount is required')
    .refine((val) => Number(val) > 0, 'Amount must be greater than 0'),
  category: z.enum(CATEGORIES, { message: 'Pick a category' }),
  note: z.string().trim().max(100, 'Note must be 100 characters or less').optional(),
});

type ExpenseFormData = z.infer<typeof schema>;

export default function AddExpenseScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ExpenseFormData>({
    resolver: zodResolver(schema),
    defaultValues: { amount: '', note: '' },
  });

  const submitData = async (data: ExpenseFormData) => {
    if (!user) return;
    await addExpense(user.id, {
      amount: Number(data.amount),
      category: data.category,
      note: data.note,
    });
    reset();
    router.navigate('/');
  };

  return (
    <KeyboardAvoidingView
      className="screen"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerClassName="screen-content" keyboardShouldPersistTaps="always">
        <View className="auth-card">
          <View className="auth-form">
            <View className="auth-field">
              <Text className="auth-label">Amount (৳)</Text>
              <Controller
                control={control}
                name="amount"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    className={`auth-input ${errors.amount ? 'auth-input-error' : ''}`}
                    placeholder="0"
                    keyboardType="decimal-pad"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                  />
                )}
              />
              {errors.amount && <Text className="auth-error">{errors.amount.message}</Text>}
            </View>

            <View className="auth-field">
              <Text className="auth-label">Category</Text>
              <Controller
                control={control}
                name="category"
                render={({ field: { onChange, value } }) => (
                  <View className="chip-grid">
                    {CATEGORIES.map((cat) => {
                      const selected = value === cat;
                      return (
                        <Pressable
                          key={cat}
                          className={`chip ${selected ? 'chip-selected' : ''}`}
                          onPress={() => onChange(cat)}
                        >
                          <Text className={`chip-text ${selected ? 'chip-text-selected' : ''}`}>
                            {CATEGORY_META[cat].emoji} {cat}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              />
              {errors.category && <Text className="auth-error">{errors.category.message}</Text>}
            </View>

            <View className="auth-field">
              <Text className="auth-label">Note (optional)</Text>
              <Controller
                control={control}
                name="note"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    className={`auth-input ${errors.note ? 'auth-input-error' : ''}`}
                    placeholder="e.g. Lunch"
                    value={value ?? ''}
                    onBlur={onBlur}
                    onChangeText={onChange}
                  />
                )}
              />
              {errors.note && <Text className="auth-error">{errors.note.message}</Text>}
            </View>

            <Pressable
              className={`auth-button ${isSubmitting ? 'auth-button-disabled' : ''}`}
              onPress={() => {
                Keyboard.dismiss();
                handleSubmit(submitData)();
              }}
              disabled={isSubmitting}
            >
              <Text className="auth-button-text">Save Expense</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
