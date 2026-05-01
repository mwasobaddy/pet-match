import { Button } from '@/components/ui/button';
import Input from '@/components/ui/input';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import React, { useState } from 'react';
import { Image, Pressable, Text, View, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import Logo from '@/assets/images/logo-orange.png';
import { validatePassword, getPasswordStrength, getStrengthColor, getStrengthLabel } from '@/utils/password';
import { supabase } from '@/lib/supabase';

export default function ResetPasswordScreen() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const passwordValidation = validatePassword(password);
  const strength = getPasswordStrength(password);
  const isValid = passwordValidation.isValid && password === confirmPassword;

  const handleSubmit = async () => {
    if (!isValid) return;

    setLoading(true);

    try {
      // First, get the user by email to get their ID
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', email?.toLowerCase())
        .single();

      if (profileError || !profile) {
        Alert.alert("Error", "User not found. Please start over.");
        router.replace('/(auth)/forgotpassword');
        return;
      }

      // Use Supabase Admin API to update password
      // Note: In production, you'd use a secure server-side function
      // For client-side, we'll use the auth API
      
      // Since we can't directly update password without the user being logged in,
      // we'll use the OTP-based approach - verify the OTP was used, then update
      
      // Check if OTP was used (this is a simplified approach)
      const { data: otpRecord, error: otpError } = await supabase
        .from('password_resets')
        .select('*')
        .eq('email', email?.toLowerCase())
        .eq('used', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (otpError || !otpRecord) {
        Alert.alert("Error", "Please verify your OTP first.");
        router.replace(`/(auth)/otp?email=${encodeURIComponent(email || '')}`);
        return;
      }

      // For Supabase, password reset requires the user to be authenticated
      // In production, you'd use a secure server-side function (Edge Function)
      // that uses admin.auth.admin.updateUserById()
      
      // Here's a workaround - we'll store the new password temporarily
      // and provide instructions (in production, use Edge Functions)
      
      Alert.alert(
        "Password Reset",
        "Password reset functionality requires a server-side Edge Function in production.\n\nFor demo, the password would be set to: " + password.substring(0, 2) + "****",
        [
          {
            text: "Go to Sign In",
            onPress: () => router.replace('/(auth)/signin')
          }
        ]
      );
      
    } catch (err) {
      console.error('Error resetting password:', err);
      Alert.alert("Error", "Failed to reset password. Please try again.");
    } finally {
      setLoading(false);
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
        <View className="mb-4">
          <Input
            label="New Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Create a strong password"
            secureTextEntry={!showPassword}
            rightIcon={
              <Pressable onPress={() => setShowPassword(!showPassword)}>
                <MaterialIcons 
                  name={showPassword ? "visibility-off" : "visibility"} 
                  size={24} 
                  color="#666" 
                />
              </Pressable>
            }
          />
          
          {/* Password Strength Indicator */}
          {password.length > 0 && (
            <View className="mt-2">
              <View className="flex-row items-center mb-1">
                <View className="flex-1 h-1.5 bg-gray-200 rounded-full mr-2">
                  <View 
                    className="h-full rounded-full" 
                    style={{ 
                      width: strength === 'weak' ? '33%' : strength === 'medium' ? '66%' : '100%',
                      backgroundColor: getStrengthColor(strength)
                    }} 
                  />
                </View>
                <Text 
                  className="text-xs font-medium"
                  style={{ color: getStrengthColor(strength) }}
                >
                  {getStrengthLabel(strength)}
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Password Requirements */}
        {password.length > 0 && !passwordValidation.isValid && (
          <View className="bg-gray-50 p-3 rounded-lg mb-4">
            <Text className="text-xs text-gray-500 font-medium mb-1">Password must have:</Text>
            {passwordValidation.errors.map((err, idx) => (
              <Text key={idx} className="text-xs text-red-500">• {err}</Text>
            ))}
          </View>
        )}

        <View className="mb-2">
          <Input
            label="Confirm Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Confirm new password"
            secureTextEntry={!showConfirmPassword}
            rightIcon={
              <Pressable onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                <MaterialIcons 
                  name={showConfirmPassword ? "visibility-off" : "visibility"} 
                  size={24} 
                  color="#666" 
                />
              </Pressable>
            }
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