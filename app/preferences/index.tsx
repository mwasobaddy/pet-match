import { MaterialIcons } from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Pet types - in production, comes from backend config
const PET_TYPES = [
  { id: 'dog', name: 'Dog', icon: 'pets' },
  { id: 'cat', name: 'Cat', icon: 'pets' },
  { id: 'bird', name: 'Bird', icon: 'flutter-dash' },
  { id: 'fish', name: 'Fish', icon: 'water' },
  { id: 'rabbit', name: 'Rabbit', icon: 'cruelty-free' },
  { id: 'hamster', name: 'Hamster', icon: 'pets' },
  { id: 'other', name: 'Other', icon: 'favorite' },
];

// Distance options (in km)
const DISTANCE_OPTIONS = [10, 25, 50, 100, 200, 500];

// Age preferences
const AGE_PREFERENCES = ['18-25', '26-35', '36-45', '46-55', '55+'];

// Owner genders
const GENDER_OPTIONS = [
  { id: 'male', name: 'Male', icon: 'male' },
  { id: 'female', name: 'Female', icon: 'female' },
  { id: 'any', name: 'Everyone', icon: 'people' },
];

export default function MatchingPreferencesScreen() {
  const [selectedPetTypes, setSelectedPetTypes] = useState<string[]>(['dog', 'cat']);
  const [maxDistance, setMaxDistance] = useState(50);
  const [showAllPets, setShowAllPets] = useState(true);
  
  // Owner filters (premium features)
  const [ownerAgePreferences, setOwnerAgePreferences] = useState<string[]>([]);
  const [ownerGender, setOwnerGender] = useState('any');
  const [isPremium, setIsPremium] = useState(false); // Mock: toggle for demo

  const togglePetType = (typeId: string) => {
    if (selectedPetTypes.includes(typeId)) {
      setSelectedPetTypes(prev => prev.filter(t => t !== typeId));
    } else if (selectedPetTypes.length < 5) {
      setSelectedPetTypes(prev => [...prev, typeId]);
    }
  };

  const toggleAgePreference = (age: string) => {
    if (ownerAgePreferences.includes(age)) {
      setOwnerAgePreferences(prev => prev.filter(a => a !== age));
    } else {
      setOwnerAgePreferences(prev => [...prev, age]);
    }
  };

  const handleSave = () => {
    // TODO: Save preferences to backend
    console.log('Saving preferences:', {
      petTypes: selectedPetTypes,
      maxDistance,
      showAllPets,
      ownerAgePreferences: isPremium ? ownerAgePreferences : undefined,
      ownerGender: isPremium ? ownerGender : undefined,
    });
    
    // Navigate back
    router.back();
  };

  const PetTypeBadge = ({ type, selected, onPress, disabled }: { 
    type: typeof PET_TYPES[0], 
    selected: boolean, 
    onPress: () => void,
    disabled?: boolean
  }) => (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={`px-4 py-2 rounded-full border-2 items-center min-w-[80px] ${
        selected 
          ? 'border-[#F59245] bg-[#F59245]' 
          : 'border-gray-200 bg-white'
      } ${disabled ? 'opacity-50' : ''}`}
    >
      <MaterialIcons 
        name={type.icon as any} 
        size={20} 
        color={selected ? '#FFFFFF' : '#6B7280'} 
      />
      <Text className={`text-sm font-medium mt-1 ${
        selected ? 'text-white' : 'text-gray-600'
      }`}>
        {type.name}
      </Text>
    </Pressable>
  );

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="flex-row items-center px-4 py-4 bg-white border-b border-gray-200">
          <Pressable onPress={() => router.back()} className="w-10 h-10 items-center justify-center">
            <MaterialIcons name="arrow-back" size={24} color="#374151" />
          </Pressable>
          <Text className="text-xl font-bold text-gray-800 ml-2">Preferences</Text>
        </View>

        {/* Premium Toggle (Demo) */}
        <View className="mx-4 mt-4 bg-gradient-to-r from-amber-50 to-orange-50 p-4 rounded-2xl border border-amber-200">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center">
              <MaterialIcons name="workspace-premium" size={28} color="#F59E0B" />
              <View className="ml-3">
                <Text className="font-semibold text-gray-800">Premium Demo</Text>
                <Text className="text-gray-500 text-sm">Toggle to test premium features</Text>
              </View>
            </View>
            <Switch
              value={isPremium}
              onValueChange={setIsPremium}
              trackColor={{ false: '#E5E7EB', true: '#F59E0B' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Pet Types */}
        <View className="mt-6">
          <Text className="text-base font-semibold text-gray-800 px-4 mb-3">
            Pet Types You Want to See
          </Text>
          <View className="bg-white mx-4 rounded-2xl border border-gray-200 p-4">
            <View className="flex-row flex-wrap gap-2">
              {PET_TYPES.map((type) => (
                <PetTypeBadge
                  key={type.id}
                  type={type}
                  selected={selectedPetTypes.includes(type.id)}
                  onPress={() => togglePetType(type.id)}
                />
              ))}
            </View>
            {selectedPetTypes.length === 0 && (
              <Text className="text-red-500 text-sm mt-3 text-center">
                Select at least one pet type
              </Text>
            )}
          </View>
        </View>

        {/* Show All Pets Toggle */}
        <View className="mt-4 bg-white mx-4 rounded-2xl border border-gray-200 p-4">
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="font-medium text-gray-800">Show All Pet Types</Text>
              <Text className="text-gray-500 text-sm">Disable to only see selected types</Text>
            </View>
            <Switch
              value={showAllPets}
              onValueChange={setShowAllPets}
              trackColor={{ false: '#E5E7EB', true: '#F59245' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Distance */}
        <View className="mt-6">
          <View className="flex-row items-center justify-between px-4 mb-3">
            <Text className="text-base font-semibold text-gray-800">
              Maximum Distance
            </Text>
            <Text className="text-[#F59245] font-bold text-lg">
              {maxDistance} km
            </Text>
          </View>
          <View className="bg-white mx-4 rounded-2xl border border-gray-200 p-4">
            <View className="flex-row flex-wrap gap-2 justify-center">
              {DISTANCE_OPTIONS.map((distance) => (
                <Pressable
                  key={distance}
                  onPress={() => setMaxDistance(distance)}
                  className={`px-4 py-2 rounded-full border-2 ${
                    maxDistance === distance
                      ? 'border-[#F59245] bg-[#F59245]'
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  <Text className={`font-medium ${
                    maxDistance === distance ? 'text-white' : 'text-gray-600'
                  }`}>
                    {distance} km
                  </Text>
                </Pressable>
              ))}
            </View>
            {maxDistance > 100 && (
              <Text className="text-amber-600 text-sm text-center mt-3">
                ⚠️ Distance over 100 km is a Premium feature
              </Text>
            )}
          </View>
        </View>

        {/* Owner Preferences (Premium) */}
        <View className="mt-6">
          <View className="flex-row items-center justify-between px-4 mb-3">
            <View className="flex-row items-center">
              <Text className="text-base font-semibold text-gray-800">
                Owner Preferences
              </Text>
              {!isPremium && (
                <View className="ml-2 bg-amber-100 px-2 py-0.5 rounded-full">
                  <Text className="text-amber-700 text-xs font-medium">Premium</Text>
                </View>
              )}
            </View>
          </View>
          
          <View className="bg-white mx-4 rounded-2xl border border-gray-200 overflow-hidden">
            {!isPremium ? (
              <Pressable className="p-6 items-center" onPress={() => router.push('/subscription')}>
                <MaterialIcons name="lock" size={32} color="#9CA3AF" />
                <Text className="text-gray-500 mt-2 text-center">
                  Upgrade to Premium to filter{'\n'}by owner age and gender
                </Text>
                <View className="mt-3 bg-[#F59245] px-4 py-2 rounded-full">
                  <Text className="text-white font-medium">Upgrade to Premium</Text>
                </View>
              </Pressable>
            ) : (
              <>
                {/* Gender */}
                <View className="p-4 border-b border-gray-100">
                  <Text className="text-gray-600 font-medium mb-3">Owner's Gender</Text>
                  <View className="flex-row gap-2">
                    {GENDER_OPTIONS.map((gender) => (
                      <Pressable
                        key={gender.id}
                        onPress={() => setOwnerGender(gender.id)}
                        className={`flex-1 py-3 rounded-xl items-center border-2 flex-row gap-2 ${
                          ownerGender === gender.id
                            ? 'border-[#F59245] bg-[#F59245]/5'
                            : 'border-gray-200'
                        }`}
                      >
                        <MaterialIcons 
                          name={gender.icon as any} 
                          size={20} 
                          color={ownerGender === gender.id ? '#F59245' : '#9CA3AF'} 
                        />
                        <Text className={`font-medium ${
                          ownerGender === gender.id ? 'text-[#F59245]' : 'text-gray-600'
                        }`}>
                          {gender.name}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>

                {/* Age */}
                <View className="p-4">
                  <Text className="text-gray-600 font-medium mb-3">Owner's Age</Text>
                  <View className="flex-row flex-wrap gap-2">
                    {AGE_PREFERENCES.map((age) => {
                      const selected = ownerAgePreferences.includes(age);
                      return (
                        <Pressable
                          key={age}
                          onPress={() => toggleAgePreference(age)}
                          className={`px-4 py-2 rounded-full border-2 ${
                            selected
                              ? 'border-[#F59245] bg-[#F59245]'
                              : 'border-gray-200 bg-white'
                          }`}
                        >
                          <Text className={`font-medium ${
                            selected ? 'text-white' : 'text-gray-600'
                          }`}>
                            {age}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                  {ownerAgePreferences.length === 0 && (
                    <Text className="text-gray-400 text-sm mt-2">
                      No age filter (show all ages)
                    </Text>
                  )}
                </View>
              </>
            )}
          </View>
        </View>

        {/* Spacing for bottom button */}
        <View className="h-32" />
      </ScrollView>

      {/* Save Button */}
      <View className="absolute bottom-0 left-0 right-0 px-4 pb-4 bg-white border-t border-gray-200">
        <Pressable
          onPress={handleSave}
          disabled={selectedPetTypes.length === 0}
          className={`py-4 rounded-full items-center ${
            selectedPetTypes.length > 0 ? 'bg-[#F59245]' : 'bg-gray-200'
          }`}
        >
          <Text className={`text-lg font-bold ${
            selectedPetTypes.length > 0 ? 'text-white' : 'text-gray-400'
          }`}>
            Save Preferences
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}