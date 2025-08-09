import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useAuth } from './AuthProvider';

export const LoginScreen: React.FC = () => {
  const { login } = useAuth();
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleLogin = async () => {
    try {
      setIsLoggingIn(true);
      await login();
    } catch (error) {
      Alert.alert(
        'Login Failed',
        'Unable to sign in. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <View className="flex-1 bg-gray-50 justify-center items-center px-6">
      {/* Logo/Header Section */}
      <View className="items-center mb-12">
        <View className="w-20 h-20 bg-blue-600 rounded-full justify-center items-center mb-4">
          <Text className="text-white text-2xl font-bold">A</Text>
        </View>
        <Text className="text-3xl font-bold text-gray-900 mb-2">
          Aviation Content Library
        </Text>
        <Text className="text-gray-600 text-center leading-6">
          Sign in with your Microsoft account to access aviation content and AI assistance
        </Text>
      </View>

      {/* Login Button */}
      <TouchableOpacity
        onPress={handleLogin}
        disabled={isLoggingIn}
        className="w-full bg-blue-600 py-4 rounded-lg flex-row justify-center items-center mb-6"
      >
        {isLoggingIn ? (
          <ActivityIndicator color="white" size="small" />
        ) : (
          <>
            <Text className="text-white font-semibold text-lg mr-2">
              Sign in with Microsoft
            </Text>
            <Text className="text-white text-lg">→</Text>
          </>
        )}
      </TouchableOpacity>

      {/* Info Section */}
      <View className="bg-blue-50 p-4 rounded-lg w-full">
        <Text className="text-blue-800 font-medium mb-2">
          What you&apos;ll get access to:
        </Text>
        <Text className="text-blue-700 mb-1">• Aviation content library</Text>
        <Text className="text-blue-700 mb-1">• AI-powered search assistant</Text>
        <Text className="text-blue-700 mb-1">• Personalized content recommendations</Text>
        <Text className="text-blue-700">• Secure document access</Text>
      </View>
    </View>
  );
};