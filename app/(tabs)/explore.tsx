import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import { useCallback, useState, useEffect } from 'react';
import { Pressable, Text, View, Image, ActivityIndicator } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import MatchModal from '@/components/ui/match-modal';
import SwipeCard, { Pet } from '@/components/ui/swipe-card';
import PetSwitcher from '@/components/ui/pet-switcher';
import { useAuthStore } from '@/store/auth.store';
import { supabase } from '@/lib/supabase';

// Default placeholder image for pets without photos
const DEFAULT_PET_IMAGE = 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=800&q=80';

interface UserPet {
  id: string;
  name: string;
  type: string;
  photos: string[];
  is_default: boolean;
}

export default function ExploreScreen() {
  const user = useAuthStore((state) => state.user);
  const [userPets, setUserPets] = useState<UserPet[]>([]);
  const [selectedPet, setSelectedPet] = useState<UserPet | null>(null);
  const [loadingPets, setLoadingPets] = useState(true);
  const [loadingExplore, setLoadingExplore] = useState(true);
  const [switcherVisible, setSwitcherVisible] = useState(false);
  
  const [pets, setPets] = useState<Pet[]>([]);
  const [lastDirection, setLastDirection] = useState<string | null>(null);
  const [matchModalVisible, setMatchModalVisible] = useState(false);
  const [matchedPet, setMatchedPet] = useState<Pet | null>(null);

  // Fetch user's pets
  useEffect(() => {
    const fetchUserPets = async () => {
      if (!user) return;
      
      const { data, error } = await supabase
        .from('pets')
        .select('id, name, type, photos, is_default')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (!error && data) {
        setUserPets(data);
        // Set the default pet as selected initially
        const defaultPet = data.find(p => p.is_default) || data[0] || null;
        setSelectedPet(defaultPet);
      }
      setLoadingPets(false);
    };
    
    fetchUserPets();
  }, [user]);

  // Fetch pets for explore (all pets except user's own)
  useEffect(() => {
    const fetchExplorePets = async () => {
      try {
        // Get user's pet IDs to exclude them
        const userPetIds = userPets.map(p => p.id);
        
        // Fetch all pets from other users
        let query = supabase
          .from('pets')
          .select('id, name, type, breed, age, photos, user_id')
          .order('created_at', { ascending: false });
        
        // If user has pets, exclude their own
        if (userPetIds.length > 0) {
          query = query.not('id', 'in', `(${userPetIds.join(',')})`);
        }
        
        const { data, error } = await query.limit(50);
        
        if (error) {
          console.log('Error fetching explore pets:', error.message);
          setPets([]);
        } else if (data) {
          // Transform to Pet interface
          const transformedPets: Pet[] = data.map(pet => ({
            id: pet.id,
            name: pet.name,
            type: pet.type,
            breed: pet.breed || 'Unknown',
            age: pet.age || 1,
            distance: `${Math.floor(Math.random() * 10) + 1} km`, // Placeholder - would come from location
            image: pet.photos && pet.photos.length > 0 
              ? pet.photos[0] 
              : DEFAULT_PET_IMAGE,
            owner: 'Pet Owner', // Would come from profile
          }));
          setPets(transformedPets);
        }
      } catch (error) {
        console.error('Error fetching explore pets:', error);
        setPets([]);
      } finally {
        setLoadingExplore(false);
      }
    };

    if (user) {
      fetchExplorePets();
    }
  }, [user, userPets]);

  const getPetImage = (pet: UserPet): string => {
    if (pet.photos && pet.photos.length > 0) {
      return pet.photos[0];
    }
    return 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=200';
  };

  const handleSwipe = useCallback(async (direction: 'left' | 'right' | 'up', petId: string) => {
    // Find the pet before removing from state
    const swipedPet = pets.find(p => p.id === petId);
    
    // Remove swiped pet from stack
    setPets((prev) => prev.filter((pet) => pet.id !== petId));

    // Store last swipe direction for feedback
    if (direction === 'right') setLastDirection('Liked!');
    else if (direction === 'left') setLastDirection('Passed');
    else if (direction === 'up') setLastDirection('Super Liked!');

    // If swiped right (like) or up (super like), save to database
    if (direction === 'right' || direction === 'up') {
      try {
        const { error } = await supabase
          .from('likes')
          .insert({
            liker_id: user?.id,
            liked_pet_id: petId,
            type: direction === 'up' ? 'superlike' : 'like'
          });
        
        if (error && error.code !== '23505') { // Ignore unique constraint violations
          console.log('Error saving like:', error.message);
        }
      } catch (error) {
        console.log('Error saving like:', error);
      }
      
      // Randomly show match modal (30% chance)
      if (Math.random() < 0.3 && swipedPet) {
        setMatchedPet(swipedPet);
        setMatchModalVisible(true);
      }
    }

    console.log(`Swiped ${direction} on pet ${petId}`);
  }, [pets, user]);

  const handleUndo = useCallback(async () => {
    try {
      // Get user's pet IDs to exclude them
      const userPetIds = userPets.map(p => p.id);
      
      // Refetch pets from database
      let query = supabase
        .from('pets')
        .select('id, name, type, breed, age, photos, user_id')
        .order('created_at', { ascending: false });
      
      if (userPetIds.length > 0) {
        query = query.not('id', 'in', `(${userPetIds.join(',')})`);
      }
      
      const { data, error } = await query.limit(50);
      
      if (!error && data) {
        const transformedPets: Pet[] = data.map(pet => ({
          id: pet.id,
          name: pet.name,
          type: pet.type,
          breed: pet.breed || 'Unknown',
          age: pet.age || 1,
          distance: `${Math.floor(Math.random() * 10) + 1} km`,
          image: pet.photos && pet.photos.length > 0 
            ? pet.photos[0] 
            : DEFAULT_PET_IMAGE,
          owner: 'Pet Owner',
        }));
        setPets(transformedPets);
      }
    } catch (error) {
      console.error('Error resetting pets:', error);
    }
    setLastDirection(null);
  }, [userPets]);

  const renderCards = () => {
    if (loadingExplore) {
      return (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#F59245" />
          <Text className="text-gray-500 mt-4">Finding pets near you...</Text>
        </View>
      );
    }
    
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
        <View className="px-4 py-3">
          {/* Pet Switcher */}
          {loadingPets ? (
            <View className="items-center py-2">
              <ActivityIndicator size="small" color="#F59245" />
            </View>
          ) : userPets.length > 0 ? (
            <Pressable 
              className="flex-row items-center bg-gray-100 rounded-full px-3 py-2"
              onPress={() => setSwitcherVisible(true)}
            >
              <Image
                source={{ uri: selectedPet ? getPetImage(selectedPet) : 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=200' }}
                className="w-8 h-8 rounded-full"
              />
              <Text className="ml-2 font-semibold text-gray-800 flex-1">
                {selectedPet?.name || 'Select Pet'}
              </Text>
              <Ionicons name="chevron-down" size={20} color="#666" />
            </Pressable>
          ) : (
            <Pressable 
              className="flex-row items-center bg-[#F59245]/10 rounded-full px-3 py-2"
              onPress={() => router.push('/onboarding/pet-type')}
            >
              <Ionicons name="add" size={20} color="#F59245" />
              <Text className="ml-2 font-semibold text-[#F59245]">
                Add a pet to start matching
              </Text>
            </Pressable>
          )}
          
          {/* Action Buttons Row */}
          <View className="flex-row items-center justify-between mt-3">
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

        {/* Pet Switcher Modal */}
        <PetSwitcher
          pets={userPets}
          selectedPet={selectedPet}
          onSelectPet={(pet) => setSelectedPet(pet)}
          visible={switcherVisible}
          onClose={() => setSwitcherVisible(false)}
        />
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}