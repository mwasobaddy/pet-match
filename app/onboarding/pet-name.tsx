import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { supabase } from '@/lib/supabase';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

export default function PetName() {
  const params = useLocalSearchParams<{ type: string; edit?: string; petId?: string }>();
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [initialName, setInitialName] = useState('');

  const isEditMode = params.edit === 'true';
  const editPetId = params.petId;

  useEffect(() => {
    if (isEditMode && editPetId) {
      setLoading(true);
      supabase
        .from('pets')
        .select('name')
        .eq('id', editPetId)
        .single()
        .then(({ data }) => {
          if (data) {
            setName(data.name || '');
            setInitialName(data.name || '');
          }
          setLoading(false);
        });
    }
  }, [isEditMode, editPetId]);

  const handleNext = () => {
    if (name.trim()) {
      const navigationParams: any = { type: params.type, name: name.trim() };
      
      if (isEditMode && editPetId) {
        navigationParams.edit = 'true';
        navigationParams.petId = editPetId;
      }
      
      router.push({
        pathname: '/onboarding/pet-details',
        params: navigationParams
      });
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size="large" color="#F59245" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 px-6 pt-6">
        {/* Back Button */}
        <Pressable 
          className="self-start mb-4"
          onPress={() => router.back()}
        >
          <MaterialIcons name="arrow-back" size={24} color="#666" />
        </Pressable>

        {/* Progress */}
        <View className="flex-row gap-2 mb-6">
          <View className="flex-1 h-1 bg-[#F59245] rounded-full" />
          <View className="flex-1 h-1 bg-[#F59245] rounded-full" />
          <View className="flex-1 h-1 bg-gray-200 rounded-full" />
        </View>

        {/* Header */}
        <Text className="text-2xl font-bold text-gray-800 mb-2">
          {isEditMode ? `Update ${initialName || 'pet'}'s name` : `What's your ${params.type}'s name?`}
        </Text>
        <Text className="text-gray-500 mb-8">
          {isEditMode ? 'Change the name' : 'Give your furry friend a name'}
        </Text>

        {/* Name Input */}
        <View className="mt-4">
          <Text className="text-gray-600 font-medium mb-2">Pet Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Enter pet name"
            placeholderTextColor="#9CA3AF"
            className="border border-gray-300 rounded-xl px-4 py-4 text-lg bg-white"
            autoFocus
            autoCapitalize="words"
            maxLength={30}
          />
        </View>
      </View>

      {/* Bottom Button */}
      <View className="px-6 pb-6">
        <Pressable
          onPress={handleNext}
          disabled={!name.trim()}
          className={`py-4 rounded-full items-center ${
            name.trim() ? 'bg-[#F59245]' : 'bg-gray-200'
          }`}
        >
          <Text className={`text-lg font-bold ${
            name.trim() ? 'text-white' : 'text-gray-400'
          }`}>
            Continue
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}