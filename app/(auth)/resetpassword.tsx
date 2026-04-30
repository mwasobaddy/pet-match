import { Button } from '@/components/ui/button';
import Input from '@/components/ui/input';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import React, { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import Logo from '@/assets/images/logo-orange.png';

export default function ResetPasswordScreen() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const isValid = password.length >= 6 && password === confirmPassword;

  const handleSubmit = async () => {
    if (isValid) {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      setLoading(false);
      router.replace('/(auth)/signin');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 justify-start px-8">
        <View className="justify-center">
          {/* Back & Title */}
          <View className='flex-row gap-2 items-center my-2 mb-6'>
            <Pressable onPress={() => router.back()}>
              <MaterialCommunityIcons name="arrow-left" size={28} color="#F59245" />
            </Pressable>

            <View>
              <Text className="text-[#F59245] text-[32px] font-bold">
                Reset Password
              </Text>
            </View>
          </View>

          {/* Logo */}
          <View className="h-[180px] w-[180px] mb-6 self-center">
            <Image source={Logo} className="h-full w-full" resizeMode="contain" />
          </View>
        </View>

        {/* Description */}
        <Text className="text-gray-700 text-lg mb-8 text-center">
          Create a new password to secure your account.
        </Text>

        {/* Password Fields */}
        <View className="mb-5">
          <Input
            label="New Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Enter new password"
            secureTextEntry
          />
        </View>

        <View className="mb-2">
          <Input
            label="Confirm Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Confirm new password"
            secureTextEntry
          />
        </View>

        {/* Match indicator */}
        {confirmPassword.length > 0 && (
          <View className="flex-row items-center mb-4">
            <MaterialCommunityIcons 
              name={password === confirmPassword ? "check-circle" : "close-circle"} 
              size={16} 
              color={password === confirmPassword ? "#22C55E" : "#EF4444"} 
            />
            <Text className={`ml-2 text-sm ${password === confirmPassword ? 'text-green-600' : 'text-red-500'}`}>
              {password === confirmPassword ? 'Passwords match' : 'Passwords do not match'}
            </Text>
          </View>
        )}

        {/* Submit Button */}
        <View className="my-4">
          <Button
            icon={<MaterialCommunityIcons name="shield-check" size={16} color="white" />}
            label={loading ? "" : "Reset Password"}
            loading={loading}
            disabled={!isValid || loading}
            onPress={handleSubmit}
          />
        </View>

        {/* Back to Sign In */}
        <Text className="flex-1 mb-0 text-center">
          Remember your password?{' '}
          <Text 
            className="text-[#F59245] font-semibold"
            onPress={() => router.push('/(auth)/signin')}
          >
            Sign In
          </Text>
        </Text>
      </View>
    </SafeAreaView>
  );
}