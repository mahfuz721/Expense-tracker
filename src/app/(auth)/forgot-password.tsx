import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Alert,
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
  firstName: z.string().min(2).max(30),
  lastName: z.string().min(2).max(30),
});

type ForgotPasswordFormData = z.infer<typeof schema>;

export default function ForgotPassword() {
  const { recoverPassword } = useAuth();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', firstName: '', lastName: '' },
  });

  const submitData = async (data: ForgotPasswordFormData) => {
    const result = await recoverPassword(data.email, data.firstName, data.lastName);
    if (!result.ok) {
      setError('root', { message: result.error });
      return;
    }

    const message = `Your password is: ${result.password}`;
    if (Platform.OS === 'web') {
      window.alert(message);
    } else {
      Alert.alert('Password Found', message, [{ text: 'OK' }]);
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
          <Text className="auth-title">Forgot Password</Text>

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
                <Text className="auth-label">First Name</Text>
                <Controller
                  control={control}
                  name="firstName"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      className={`auth-input ${errors.firstName ? 'auth-input-error' : ''}`}
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                    />
                  )}
                />
                {errors.firstName && (
                  <Text className="auth-error">{errors.firstName.message}</Text>
                )}
              </View>

              <View className="auth-field">
                <Text className="auth-label">Last Name</Text>
                <Controller
                  control={control}
                  name="lastName"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      className={`auth-input ${errors.lastName ? 'auth-input-error' : ''}`}
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                    />
                  )}
                />
                {errors.lastName && (
                  <Text className="auth-error">{errors.lastName.message}</Text>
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
                <Text className="auth-button-text">Verify & Show Password</Text>
              </Pressable>
            </View>
          </View>

          <View className="auth-link-row">
            <Text className="auth-link-copy">Remembered your password?</Text>
            <Link href="/(auth)/sign-in" className="auth-link">
              Sign In
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
