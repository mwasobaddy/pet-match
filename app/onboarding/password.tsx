import Entypo from '@expo/vector-icons/Entypo';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import Input from '@/components/ui/input';
import { useAuthStore } from '@/store/auth.store';

export default function OnboardingPasswordScreen() {
  const { requirePassword, firstName, lastName, mobile } = useLocalSearchParams<{ 
    requirePassword?: string; 
    firstName?: string; 
    lastName?: string;
    mobile?: string;
  }>();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const needsPassword = requirePassword === 'true';
  
  const isValid = needsPassword 
    ? password.trim().length >= 8 && password === confirmPassword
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
      
      // Mark onboarding as completed
      await useAuthStore.getState().setOnboardingCompleted();
      
      // Navigate to pet profile creation
      router.replace('/onboarding/pet-type');
    } catch (error) {
      console.error('Error completing onboarding:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#FFFFFF]">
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
          <View className="mb-5">
            <Input
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="********"
              secureTextEntry
            />
          </View>

          <View className="mb-5">
            <Input
              label="Confirm Password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="********"
              secureTextEntry
              error={confirmPassword.length > 0 && password !== confirmPassword ? 'Passwords do not match' : undefined}
            />
          </View>

          <Text className="text-gray-500 text-sm mb-4">
            Password must be at least 8 characters
          </Text>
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