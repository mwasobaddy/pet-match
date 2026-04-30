import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import MatchModal from '@/components/ui/match-modal';
import SwipeCard, { Pet } from '@/components/ui/swipe-card';

// Mock data - replace with API call
const MOCK_PETS: Pet[] = [
  {
    id: '1',
    name: 'Buddy',
    type: 'Dog',
    breed: 'Golden Retriever',
    age: 3,
    distance: '2 km',
    image: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=800&q=80',
    owner: 'Sarah',
  },
  {
    id: '2',
    name: 'Luna',
    type: 'Cat',
    breed: 'Siamese',
    age: 2,
    distance: '5 km',
    image: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&q=80',
    owner: 'Mike',
  },
  {
    id: '3',
    name: 'Max',
    type: 'Dog',
    breed: 'German Shepherd',
    age: 4,
    distance: '3 km',
    image: 'https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?w=800&q=80',
    owner: 'Emma',
  },
  {
    id: '4',
    name: 'Bella',
    type: 'Dog',
    breed: 'Labrador',
    age: 2,
    distance: '1 km',
    image: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800&q=80',
    owner: 'James',
  },
  {
    id: '5',
    name: 'Oliver',
    type: 'Cat',
    breed: 'Persian',
    age: 1,
    distance: '4 km',
    image: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=800&q=80',
    owner: 'Lisa',
  },
  {
    id: '6',
    name: 'Charlie',
    type: 'Dog',
    breed: 'French Bulldog',
    age: 2,
    distance: '6 km',
    image: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=800&q=80',
    owner: 'David',
  },
  {
    id: '7',
    name: 'Coco',
    type: 'Dog',
    breed: 'Poodle',
    age: 3,
    distance: '2 km',
    image: 'https://images.unsplash.com/photo-1615751072497-5f5169f4d17b?w=800&q=80',
    owner: 'Anna',
  },
  {
    id: '8',
    name: 'Milo',
    type: 'Cat',
    breed: 'Maine Coon',
    age: 4,
    distance: '3 km',
    image: 'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=800&q=80',
    owner: 'Tom',
  },
  {
    id: '9',
    name: 'Rocky',
    type: 'Dog',
    breed: 'Boxer',
    age: 5,
    distance: '7 km',
    image: 'https://images.unsplash.com/photo-1543071220-6ee5bf71a54e?w=800&q=80',
    owner: 'Kate',
  },
  {
    id: '10',
    name: 'Shadow',
    type: 'Cat',
    breed: 'British Shorthair',
    age: 2,
    distance: '4 km',
    image: 'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?w=800&q=80',
    owner: 'Jack',
  },
  {
    id: '11',
    name: 'Duke',
    type: 'Dog',
    breed: 'Beagle',
    age: 1,
    distance: '5 km',
    image: 'https://images.unsplash.com/photo-1505628346881-b72b27e84530?w=800&q=80',
    owner: 'Rose',
  },
  {
    id: '12',
    name: 'Simba',
    type: 'Cat',
    breed: 'Bengal',
    age: 3,
    distance: '8 km',
    image: 'https://images.unsplash.com/photo-1592194996308-7b43878e84a6?w=800&q=80',
    owner: 'Noah',
  },
];

export default function ExploreScreen() {
  const [pets, setPets] = useState<Pet[]>(MOCK_PETS);
  const [lastDirection, setLastDirection] = useState<string | null>(null);
  const [matchModalVisible, setMatchModalVisible] = useState(false);
  const [matchedPet, setMatchedPet] = useState<Pet | null>(null);

  const handleSwipe = useCallback((direction: 'left' | 'right' | 'up', petId: string) => {
    // Remove swiped pet from stack
    setPets((prev) => prev.filter((pet) => pet.id !== petId));

    // Store last swipe direction for feedback
    if (direction === 'right') setLastDirection('Liked!');
    else if (direction === 'left') setLastDirection('Passed');
    else if (direction === 'up') setLastDirection('Super Liked!');

    // TODO: Send swipe to backend API
    // For demo: randomly simulate a match when liking (30% chance)
    if ((direction === 'right' || direction === 'up') && Math.random() < 0.3) {
      const pet = MOCK_PETS.find(p => p.id === petId);
      if (pet) {
        setMatchedPet(pet);
        setMatchModalVisible(true);
      }
    }

    console.log(`Swiped ${direction} on pet ${petId}`);
  }, []);

  const handleUndo = useCallback(() => {
    // For simplicity, just reload mock data
    // In production, you'd implement proper undo with API
    setPets(MOCK_PETS);
    setLastDirection(null);
  }, []);

  const renderCards = () => {
    if (pets.length === 0) {
      return (
        <Animated.View
          entering={FadeIn}
          exiting={FadeOut}
          className="flex-1 justify-center items-center px-8"
        >
          <MaterialCommunityIcons name="paw" size={80} color="#F59245" />
          <Text className="text-2xl font-bold text-gray-800 mt-4 text-center">
            No more pets nearby
          </Text>
          <Text className="text-gray-500 mt-2 text-center">
            Check back later for more furry friends!
          </Text>
        </Animated.View>
      );
    }

    return pets.slice(0, 3).reverse().map((pet, index) => (
      <SwipeCard
        key={pet.id}
        pet={pet}
        onSwipe={(direction) => handleSwipe(direction, pet.id)}
        isFirst={index === pets.slice(0, 3).length - 1}
      />
    ));
  };

  return (
    <GestureHandlerRootView className="flex-1">
      <SafeAreaView className="flex-1 bg-white">
        {/* Header */}
        <View className="px-4 py-3 flex-row items-center justify-between">
          <Text className="text-2xl font-bold text-[#F59245]">
            Explore
          </Text>
          <View className="flex-row gap-3">
            <Pressable
              onPress={handleUndo}
              className="w-10 h-10 bg-white rounded-full justify-center items-center shadow"
            >
              <MaterialCommunityIcons name="undo" size={20} color="#F59245" />
            </Pressable>
            <Pressable
              onPress={() => router.push('/preferences')}
              className="w-10 h-10 bg-white rounded-full justify-center items-center shadow"
            >
              <MaterialCommunityIcons name="tune-variant" size={20} color="#F59245" />
            </Pressable>
          </View>
        </View>

        {/* Last action feedback */}
        {lastDirection && (
          <Animated.View
            entering={FadeIn}
            exiting={FadeOut}
            className="mx-4 mb-2"
          >
            <Text className="text-center text-gray-600 font-medium">
              {lastDirection}
            </Text>
          </Animated.View>
        )}

        {/* Cards Stack */}
        <View className="flex-1 justify-center items-center">
          {renderCards()}
        </View>

        {/* Action Buttons */}
        <View className="px-8 pb-6 flex-row justify-center items-center gap-6">
          {/* Reject (Left) */}
          <Pressable
            onPress={() => pets[0] && handleSwipe('left', pets[0].id)}
            className="w-14 h-14 bg-white rounded-full justify-center items-center shadow-lg border-2 border-red-100"
          >
            <MaterialCommunityIcons name="close" size={28} color="#EF4444" />
          </Pressable>

          {/* Super Like (Up) */}
          <Pressable
            onPress={() => pets[0] && handleSwipe('up', pets[0].id)}
            className="w-12 h-12 bg-white rounded-full justify-center items-center shadow-lg border-2 border-blue-100"
          >
            <MaterialCommunityIcons name="star" size={24} color="#3B82F6" />
          </Pressable>

          {/* Like (Right) */}
          <Pressable
            onPress={() => pets[0] && handleSwipe('right', pets[0].id)}
            className="w-14 h-14 bg-white rounded-full justify-center items-center shadow-lg border-2 border-green-100"
          >
            <MaterialCommunityIcons name="heart" size={28} color="#22C55E" />
          </Pressable>
        </View>

        {/* Match Modal */}
        <MatchModal
          visible={matchModalVisible}
          matchedPet={matchedPet}
          onClose={() => setMatchModalVisible(false)}
        />
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}