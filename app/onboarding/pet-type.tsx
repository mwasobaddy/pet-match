import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState, useEffect } from 'react';
import { Pressable, Text, View, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '@/store/auth.store';
import { supabase } from '@/lib/supabase';

// Pet types - in production, this comes from backend config
const PET_TYPES = ['Dog', 'Cat', 'Bird', 'Fish', 'Rabbit', 'Hamster', 'Other'];

export default function PetType() {
  const user = useAuthStore((state) => state.user);
  const params = useLocalSearchParams<{ edit?: string; petId?: string; name?: string; type?: string }>();
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasExistingPets, setHasExistingPets] = useState(false);
  
  const isEditMode = params.edit === 'true';
  const editPetId = params.petId;

  useEffect(() => {
    // If in edit mode and type is provided, pre-select it
    if (isEditMode && params.type) {
      setSelectedType(params.type);
    }
  }, [isEditMode, params.type]);

  // Check if user already has pets - if so, hide skip button
  useEffect(() => {
    const checkExistingPets = async () => {
      if (!user) return;
      
      const { data } = await supabase
        .from('pets')
        .select('id')
        .eq('user_id', user.id)
        .limit(1);
      
      setHasExistingPets(!!data && data.length > 0);
    };
    
    checkExistingPets();
  }, [user]);

  const handleNext = async () => {
    if (!selectedType) return;
    
    if (isEditMode && editPetId) {
      // In edit mode, go to pet-name with existing pet data
      router.push({
        pathname: '/onboarding/pet-name',
        params: { 
          type: selectedType,
          edit: 'true',
          petId: editPetId
        }
      });
    } else {
      // Create new pet flow
      router.push({
        pathname: '/onboarding/pet-name',
        params: { type: selectedType }
      });
    }
  };

  const headerText = isEditMode 
    ? `Edit ${params.name || 'pet'}` 
    : 'What type of pet do you have?';
  const buttonText = isEditMode ? 'Continue' : 'Continue';

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 px-6 pt-6">
        {/* Back Button */}
        <Pressable 
          className="self-start mb-4"
          onPress={() => router.back()}
        >
          <MaterialCommunityIcons name="arrow-left" size={24} color="#666" />
        </Pressable>

        {/* Progress */}
        <View className="flex-row gap-2 mb-6">
          <View className="flex-1 h-1 bg-[#F59245] rounded-full" />
          <View className="flex-1 h-1 bg-gray-200 rounded-full" />
          <View className="flex-1 h-1 bg-gray-200 rounded-full" />
        </View>

        {/* Header */}
        <Text className="text-2xl font-bold text-gray-800 mb-2">
          {headerText}
        </Text>
        <Text className="text-gray-500 mb-8">
          {isEditMode ? 'Update your pet\'s type' : 'Select the type that best describes your furry friend'}
        </Text>

        {/* Skip Button - only show during initial onboarding, not when editing or adding additional pets */}
        {!isEditMode && !hasExistingPets && (
          <Pressable 
            className="self-end mb-4"
            onPress={() => {
              useAuthStore.getState().setOnboardingCompleted();
              router.replace('/(tabs)/explore');
            }}
          >
            <Text className="text-gray-400 text-sm">Skip for now</Text>
          </Pressable>
        )}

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
          disabled={!selectedType || loading}
          className={`py-4 rounded-full items-center ${
            selectedType && !loading ? 'bg-[#F59245]' : 'bg-gray-200'
          }`}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text className={`text-lg font-bold ${
              selectedType ? 'text-white' : 'text-gray-400'
            }`}>
              {buttonText}
            </Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}