import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Pet types - in production, this comes from backend config
const PET_TYPES = ['Dog', 'Cat', 'Bird', 'Fish', 'Rabbit', 'Hamster', 'Other'];

export default function PetType() {
  const [selectedType, setSelectedType] = useState<string | null>(null);

  const handleNext = () => {
    if (selectedType) {
      router.push({
        pathname: '/onboarding/pet-name',
        params: { type: selectedType }
      });
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 px-6 pt-6">
        {/* Progress */}
        <View className="flex-row gap-2 mb-6">
          <View className="flex-1 h-1 bg-[#F59245] rounded-full" />
          <View className="flex-1 h-1 bg-gray-200 rounded-full" />
          <View className="flex-1 h-1 bg-gray-200 rounded-full" />
        </View>

        {/* Header */}
        <Text className="text-2xl font-bold text-gray-800 mb-2">
          What type of pet do you have?
        </Text>
        <Text className="text-gray-500 mb-8">
          Select the type that best describes your furry friend
        </Text>

        {/* Skip Button */}
        <Pressable 
          className="self-end mb-4"
          onPress={() => {
            useAuthStore.getState().setOnboardingCompleted();
            router.replace('/(tabs)');
          }}
        >
          <Text className="text-gray-400 text-sm">Skip for now</Text>
        </Pressable>

{/* Pet Types Grid */}
 <View className="flex-row flex-wrap gap-3 justify-center">
 {PET_TYPES.map((type) => {
 const isSelected = selectedType === type;
 const iconNames: Record<string, string> = {
   Dog: 'dog',
   Cat: 'cat',
   Bird: 'bird',
   Fish: 'fish',
   Rabbit: 'rabbit',
   Hamster: 'rodent',
   Other: 'heart'
 };
 
 return (
 <Pressable
 key={type}
 onPress={() => setSelectedType(type)}
 className={`w-[45%] py-4 rounded-2xl items-center border-2 ${
 isSelected 
 ? 'border-[#F59245] bg-[#F59245]/5' 
 : 'border-gray-200 bg-white'
 }`}
 >
 <MaterialCommunityIcons 
 name={iconNames[type] as any}
 size={40} 
 color={isSelected ? '#F59245' : '#9CA3AF'} 
 />
 <Text className={`mt-2 font-semibold ${
 isSelected ? 'text-[#F59245]' : 'text-gray-600'
 }`}>
 {type}
 </Text>
 </Pressable>
 );
 })}
 </View>
      </View>

      {/* Bottom Button */}
      <View className="px-6 pb-6">
        <Pressable
          onPress={handleNext}
          disabled={!selectedType}
          className={`py-4 rounded-full items-center ${
            selectedType ? 'bg-[#F59245]' : 'bg-gray-200'
          }`}
        >
          <Text className={`text-lg font-bold ${
            selectedType ? 'text-white' : 'text-gray-400'
          }`}>
            Continue
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}