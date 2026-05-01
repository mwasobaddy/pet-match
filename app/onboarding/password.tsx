import Entypo from '@expo/vector-icons/Entypo';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import Input from '@/components/ui/input';
import { useAuthStore } from '@/store/auth.store';
import { validatePassword, getPasswordStrength, getStrengthColor, getStrengthLabel } from '@/utils/password';

export default function OnboardingPasswordScreen() {
  const { requirePassword, firstName, lastName, mobile } = useLocalSearchParams<{ 
    requirePassword?: string; 
    firstName?: string; 
    lastName?: string;
    mobile?: string;
  }>();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const needsPassword = requirePassword === 'true';
  
  const passwordValidation = validatePassword(password);
  const strength = getPasswordStrength(password);
  
  const isValid = needsPassword 
    ? passwordValidation.isValid && password === confirmPassword
    : true; // Skip validation if password not required

  const handleComplete = async () => {
    if (!isValid) return;
    
    setLoading(true);
    try {
      // Save profile data to Supabase
      const { saveProfile } = useAuthStore.getState();
      const { error } = await saveProfile({
        first_name: firstName,
        last_name: lastName,
        mobile: mobile,
      });

      if (error) {
        console.error('Error saving profile:', error);
      }
      
      // Navigate to pet onboarding - DO NOT mark complete yet!
      router.replace('/onboarding/pet-type');
    } catch (error) {
      console.error('Error completing onboarding:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 justify-start px-8">
        <View className="justify-center">
          <View className='flex-row gap-2 items-center my-2 mb-6'>
            <Pressable onPress={() => { router.back() }}>
              <MaterialIcons name="arrow-back-ios-new" size={30} color="#F59245" className='font-black' />
            </Pressable>

            <View>
              <Text className="text-[#F59245] text-[32px] font-bold text-center">
                {needsPassword ? 'Set password' : 'Almost done'}
              </Text>
            </View>
          </View>

          <Text className="text-gray-700 text-lg mb-6 font-bold">
            {needsPassword 
              ? 'Create a password for your account' 
              : 'Your account is ready!'}
          </Text>
        </View>

        {needsPassword && (
        <>
          <View className="mb-2">
            <Input
              label="Password"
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

          <View className="mb-5">
            <Input
              label="Confirm Password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Confirm your password"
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
              error={confirmPassword.length > 0 && password !== confirmPassword ? 'Passwords do not match' : undefined}
            />
          </View>
        </>
        )}

        <View className="my-4">
          <Button
            icon={needsPassword ? <Entypo name="check" size={16} color="white" /> : undefined}
            label={needsPassword ? 'Complete Setup' : 'Get Started'}
            loading={loading}
            disabled={!isValid}
            onPress={handleComplete}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}