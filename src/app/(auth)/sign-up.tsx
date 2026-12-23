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

const schema = z
  .object({
    firstName: z.string().min(2).max(30),
    lastName: z.string().min(2).max(30),
    email: z.string().email(),
   
    password: z.string().min(6).max(20),
    confirmPassword: z.string().min(6).max(20),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type SignUpFormData = z.infer<typeof schema>;

export default function SignUp() {
  const { signUp } = useAuth();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignUpFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const submitData = async (data: SignUpFormData) => {
    const result = await signUp({
      firstName: data.firstName,
      lastName: data.lastName,
      
      email: data.email,
      password: data.password,
    });
    if (!result.ok) {
      setError('email', { message: result.error });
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
          <Text className="auth-title">Sign Up</Text>

          <View className="auth-card">
            <View className="auth-form">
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

              <View className="auth-field">
                <Text className="auth-label">Confirm Password</Text>
                <Controller
                  control={control}
                  name="confirmPassword"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      className={`auth-input ${errors.confirmPassword ? 'auth-input-error' : ''}`}
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      secureTextEntry
                    />
                  )}
                />
                {errors.confirmPassword && (
                  <Text className="auth-error">{errors.confirmPassword.message}</Text>
                )}
              </View>

              <Pressable
                className={`auth-button ${isSubmitting ? 'auth-button-disabled' : ''}`}
                onPress={() => {
                  Keyboard.dismiss();
                  handleSubmit(submitData)();
                }}
                disabled={isSubmitting}
              >
                <Text className="auth-button-text">Submit</Text>
              </Pressable>
            </View>
          </View>

          <View className="auth-link-row">
            <Text className="auth-link-copy">Already have an account?</Text>
            <Link href="/(auth)/sign-in" className="auth-link">
              Sign In
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
