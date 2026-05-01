import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Personality tags - in production, this comes from backend config
const PERSONALITY_TAGS = [
  'Playful', 'Friendly', 'Calm', 'Energetic', 'Shy',
  'Loyal', 'Curious', 'Protective', 'Gentle', 'Independent'
];

// Common breeds by pet type
const BREEDS: Record<string, string[]> = {
  Dog: ['Golden Retriever', 'Labrador', 'German Shepherd', 'Bulldog', 'Poodle', 'Beagle', 'Husky', 'Other'],
  Cat: ['Siamese', 'Persian', 'Maine Coon', 'British Shorthair', 'Ragdoll', 'Bengal', 'Other'],
  Bird: ['Parrot', 'Canary', 'Finch', 'Cockatiel', 'Budgerigar', 'Other'],
  Fish: ['Goldfish', 'Betta', 'Guppy', 'Tetra', 'Angelfish', 'Other'],
  Rabbit: ['Holland Lop', 'Mini Rex', 'Flemish Giant', 'Dutch', 'Other'],
  Hamster: ['Syrian', 'Dwarf', 'Robo', 'Chinese', 'Other'],
  Other: ['Other']
};

const GENDERS = [
  { value: 'male', label: 'Male', icon: 'male' },
  { value: 'female', label: 'Female', icon: 'female' }
];

export default function PetDetails() {
  const params = useLocalSearchParams<{ type: string; name: string; edit?: string; petId?: string }>();
  const { type, name } = params;
  const isEditMode = params.edit === 'true';
  const editPetId = params.petId;
  
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<string | null>(null);
  const [breed, setBreed] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [description, setDescription] = useState('');

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(prev => prev.filter(t => t !== tag));
    } else if (selectedTags.length < 5) {
      setSelectedTags(prev => [...prev, tag]);
    }
  };

  const handleNext = () => {
    if (age && gender) {
      const navigationParams: any = { 
        type, 
        name, 
        age, 
        gender,
        breed: breed || 'Not specified',
        tags: selectedTags.join(','),
        description
      };
      
      if (isEditMode && editPetId) {
        navigationParams.edit = 'true';
        navigationParams.petId = editPetId;
      }
      
      router.push({
        pathname: '/onboarding/pet-photos',
        params: navigationParams
      });
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="flex-1 px-6 pt-6" showsVerticalScrollIndicator={false}>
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
          <View className="flex-1 h-1 bg-[#F59245] rounded-full" />
        </View>

        {/* Header */}
        <Text className="text-2xl font-bold text-gray-800 mb-2">
          {isEditMode ? `Update ${name}'s details` : `Tell us about ${name}`}
        </Text>
        <Text className="text-gray-500 mb-6">
          {isEditMode 
            ? 'Update details to help others get to know your pet' 
            : 'Add some details to help others get to know your pet'}
        </Text>

        {/* Age */}
        <View className="mb-6">
          <Text className="text-gray-600 font-medium mb-2">Age</Text>
          <View className="flex-row gap-3">
            {['Puppy/Kitten', 'Young', 'Adult', 'Senior'].map((ageGroup) => (
              <Pressable
                key={ageGroup}
                onPress={() => setAge(ageGroup)}
                className={`flex-1 py-3 rounded-xl items-center border-2 ${
                  age === ageGroup 
                    ? 'border-[#F59245] bg-[#F59245]/5' 
                    : 'border-gray-200'
                }`}
              >
                <Text className={`font-medium ${
                  age === ageGroup ? 'text-[#F59245]' : 'text-gray-600'
                }`}>
                  {ageGroup}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Gender */}
        <View className="mb-6">
          <Text className="text-gray-600 font-medium mb-2">Gender</Text>
          <View className="flex-row gap-3">
            {GENDERS.map((g) => (
              <Pressable
                key={g.value}
                onPress={() => setGender(g.value)}
                className={`flex-1 py-3 rounded-xl items-center border-2 flex-row gap-2 ${
                  gender === g.value 
                    ? 'border-[#F59245] bg-[#F59245]/5' 
                    : 'border-gray-200'
                }`}
              >
                <MaterialIcons 
                  name={g.icon as any} 
                  size={24} 
                  color={gender === g.value ? '#F59245' : '#9CA3AF'} 
                />
                <Text className={`font-medium ${
                  gender === g.value ? 'text-[#F59245]' : 'text-gray-600'
                }`}>
                  {g.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Breed */}
        <View className="mb-6">
          <Text className="text-gray-600 font-medium mb-2">Breed (optional)</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
            <View className="flex-row gap-2">
              {BREEDS[type || 'Other']?.map((b) => (
                <Pressable
                  key={b}
                  onPress={() => setBreed(b)}
                  className={`px-4 py-2 rounded-full border-2 ${
                    breed === b || (!breed && b === 'Other')
                      ? 'border-[#F59245] bg-[#F59245]/5' 
                      : 'border-gray-200'
                  }`}
                >
                  <Text className={`font-medium ${
                    breed === b || (!breed && b === 'Other')
                      ? 'text-[#F59245]' 
                      : 'text-gray-600'
                  }`}>
                    {b}
                  </Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Personality Tags */}
        <View className="mb-6">
          <Text className="text-gray-600 font-medium mb-2">
            Personality (select up to 5)
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {PERSONALITY_TAGS.map((tag) => {
              const isSelected = selectedTags.includes(tag);
              return (
                <Pressable
                  key={tag}
                  onPress={() => toggleTag(tag)}
                  className={`px-4 py-2 rounded-full border-2 ${
                    isSelected 
                      ? 'border-[#F59245] bg-[#F59245]' 
                      : 'border-gray-200'
                  }`}
                >
                  <Text className={`font-medium ${
                    isSelected ? 'text-white' : 'text-gray-600'
                  }`}>
                    {tag}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Description */}
        <View className="mb-6">
          <Text className="text-gray-600 font-medium mb-2">
            Description (optional)
          </Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Tell us more about your pet..."
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={3}
            className="border border-gray-300 rounded-xl px-4 py-3 text-gray-700 bg-white h-24 text-top"
            maxLength={200}
          />
          <Text className="text-gray-400 text-sm mt-1 text-right">
            {description.length}/200
          </Text>
        </View>

        {/* Spacing for bottom button */}
        <View className="h-24" />
      </ScrollView>

      {/* Bottom Button */}
      <View className="absolute bottom-0 left-0 right-0 px-6 pb-6 bg-white">
        <Pressable
          onPress={handleNext}
          disabled={!age || !gender}
          className={`py-4 rounded-full items-center ${
            age && gender ? 'bg-[#F59245]' : 'bg-gray-200'
          }`}
        >
          <Text className={`text-lg font-bold ${
            age && gender ? 'text-white' : 'text-gray-400'
          }`}>
            Continue
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}