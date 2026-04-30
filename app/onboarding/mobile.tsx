import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import Input from '@/components/ui/input';
import { router, useLocalSearchParams } from 'expo-router';

export default function OnboardingMobileScreen() {
  const { firstName, lastName } = useLocalSearchParams<{ firstName?: string; lastName?: string }>();
  const [mobile, setMobile] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Basic validation: should be at least 10 digits, allows + prefix
  const isValid = mobile.trim().length >= 10;

  const handleContinue = () => {
    if (!isValid) {
      setError('Please enter a valid mobile number');
      return;
    }
    router.push({
      pathname: '/onboarding/password',
      params: { firstName, lastName, mobile }
    });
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
                Your mobile
              </Text>
            </View>
          </View>

          <Text className="text-gray-700 text-lg mb-6 font-bold">
            What's your mobile number?
          </Text>
        </View>

        <View className="mb-5">
          <Input
            label="Mobile Number"
            value={mobile}
            onChangeText={(text) => {
              setMobile(text);
              setError('');
            }}
            placeholder="+1 234 567 8900"
            keyboardType="phone-pad"
            error={error}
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