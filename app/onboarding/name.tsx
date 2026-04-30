import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import Input from '@/components/ui/input';
import { router } from 'expo-router';

export default function OnboardingNameScreen() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [loading, setLoading] = useState(false);

  const isValid = firstName.trim().length > 0 && lastName.trim().length > 0;

  const handleContinue = async () => {
    if (!isValid) return;
    
    setLoading(true);
    try {
      // Save to global state or pass via params
      router.push({
        pathname: '/onboarding/mobile',
        params: { firstName, lastName }
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#FFFFFF]">
      <View className="flex-1 justify-start px-8">
        <View className="justify-center">
          <View className='flex-row gap-2 items-center my-2 mb-6'>
            <Pressable onPress={() => { router.push('/(auth)/signin') }}>
              <MaterialIcons name="arrow-back-ios-new" size={30} color="#F59245" className='font-black' />
            </Pressable>

            <View>
              <Text className="text-[#F59245] text-[32px] font-bold text-center">
                Your name
              </Text>
            </View>
          </View>

          <Text className="text-gray-700 text-lg mb-6 font-bold">
            What should we call you?
          </Text>
        </View>

        <View className="mb-5">
          <Input
            label="First Name"
            value={firstName}
            onChangeText={setFirstName}
            placeholder="John"
            autoCapitalize="words"
          />
        </View>

        <View className="mb-5">
          <Input
            label="Last Name"
            value={lastName}
            onChangeText={setLastName}
            placeholder="Doe"
            autoCapitalize="words"
          />
        </View>

        <View className="my-4">
          <Button
            icon={<MaterialIcons name="arrow-forward-ios" size={16} color="white" />}
            label="Continue"
            loading={loading}
            disabled={!isValid}
            onPress={handleContinue}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}