import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import React from 'react';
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
import { SafeAreaView } from 'react-native-safe-area-context';
import { z } from 'zod';
import { useAuth } from '@/context/AuthContext';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1, 'Password is required'),
});

type SignInFormData = z.infer<typeof schema>;

export default function SignIn() {
  const { login } = useAuth();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignInFormData>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const submitData = async (data: SignInFormData) => {
    const result = await login(data.email, data.password);
    if (!result.ok) {
      setError('root', { message: result.error });
    }
  };

  return (
    <SafeAreaView className="auth-safe-area">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          className="auth-scroll"
          contentContainerClassName="auth-content"
          keyboardShouldPersistTaps="always"
        >
          <Text className="auth-title">Sign In</Text>

          <View className="auth-card">
            <View className="auth-form">
              <View className="auth-field">
                <Text className="auth-label">Email</Text>
                <Controller
                  control={control}
                  name="email"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      className={`auth-input ${errors.email ? 'auth-input-error' : ''}`}
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                  )}
                />
                {errors.email && (
                  <Text className="auth-error">{errors.email.message}</Text>
                )}
              </View>

              <View className="auth-field">
                <Text className="auth-label">Password</Text>
                <Controller
                  control={control}
                  name="password"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      className={`auth-input ${errors.password ? 'auth-input-error' : ''}`}
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      secureTextEntry
                    />
                  )}
                />
                {errors.password && (
                  <Text className="auth-error">{errors.password.message}</Text>
                )}
              </View>

              {errors.root && (
                <Text className="auth-error text-center">{errors.root.message}</Text>
              )}

              <Pressable
                className={`auth-button ${isSubmitting ? 'auth-button-disabled' : ''}`}
                onPress={() => {
                  Keyboard.dismiss();
                  handleSubmit(submitData)();
                }}
                disabled={isSubmitting}
              >
                <Text className="auth-button-text">Sign In</Text>
              </Pressable>

              <Link href="/(auth)/forgot-password" className="auth-link text-center mt-1">
                Forgot Password?
              </Link>
            </View>
          </View>

          <View className="auth-link-row">
            <Text className="auth-link-copy">Don&apos;t have an account?</Text>
            <Link href="/(auth)/sign-up" className="auth-link">
              Sign Up
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
