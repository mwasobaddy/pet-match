import { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/auth.store';
import { supabase } from '@/lib/supabase';

interface Pet {
  id: string;
  name: string;
  type: string;
  breed: string;
  age: number;
  gender: string;
  personality_tags: string;
  description: string;
  photos: string[];
  is_default: boolean;
  created_at: string;
}

export default function MyPetsScreen() {
  const user = useAuthStore((state) => state.user);
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      const fetchPets = async () => {
        if (!user) return;
        
        setLoading(true);
        const { data, error } = await supabase
          .from('pets')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });
        
        if (!error && data) {
          setPets(data);
        }
        setLoading(false);
      };
      
      fetchPets();
    }, [user])
  );

  const handleAddPet = () => {
    router.push('/onboarding/pet-type');
  };

  const handleEditPet = (petId: string) => {
    const pet = pets.find(p => p.id === petId);
    if (pet) {
      router.push({
        pathname: '/onboarding/pet-type',
        params: { edit: 'true', petId: pet.id, name: pet.name, type: pet.type }
      });
    }
  };

  const handleDeletePet = async (petId: string) => {
    Alert.alert(
      'Delete Pet',
      'Are you sure you want to delete this pet profile?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            const { error } = await supabase
              .from('pets')
              .delete()
              .eq('id', petId);
            
            if (!error) {
              setPets(pets.filter(p => p.id !== petId));
              Alert.alert('Success', 'Pet deleted successfully!');
            } else {
              Alert.alert('Error', 'Failed to delete pet. Please try again.');
            }
          }
        },
      ]
    );
  };

  const handleSetDefault = async (petId: string) => {
    try {
      // First, remove default from all pets
      await supabase
        .from('pets')
        .update({ is_default: false })
        .eq('user_id', user?.id);
      
      // Then set the selected pet as default
      const { error } = await supabase
        .from('pets')
        .update({ is_default: true })
        .eq('id', petId);
      
      if (!error) {
        setPets(pets.map(p => ({
          ...p,
          is_default: p.id === petId
        })));
        Alert.alert('Success', 'Default pet updated!');
      } else {
        Alert.alert('Error', 'Failed to set default pet. Please try again.');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }
  };

  const getAgeLabel = (age: number): string => {
    if (age <= 1) return 'Baby';
    if (age <= 3) return 'Young';
    if (age <= 7) return 'Adult';
    return 'Senior';
  };

  const getPetImage = (pet: Pet): string => {
    if (pet.photos && pet.photos.length > 0) {
      return pet.photos[0];
    }
    return 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=200';
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-200">
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-gray-800">My Pets</Text>
        <TouchableOpacity onPress={handleAddPet}>
          <Ionicons name="add-circle" size={28} color="#F59245" />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#F59245" />
        </View>
      ) : (
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          <View className="p-4">
            <Text className="text-gray-600 mb-4">
              Manage your pet profiles. Swipe right on the discover page to match with other pets.
            </Text>

            {pets.length === 0 ? (
              <View className="items-center py-8">
                <Ionicons name="paw" size={64} color="#ccc" />
                <Text className="text-gray-500 mt-4 text-center">
                  You haven't added any pets yet.
                </Text>
                <TouchableOpacity 
                  className="mt-4 bg-[#F59245] px-6 py-3 rounded-full"
                  onPress={handleAddPet}
                >
                  <Text className="text-white font-semibold">Add Your First Pet</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                {pets.map((pet) => (
                  <View 
                    key={pet.id} 
                    className="bg-gray-50 rounded-xl p-4 mb-4 flex-row items-center"
                  >
                    <Image
                      source={{ uri: getPetImage(pet) }}
                      className="w-20 h-20 rounded-full"
                    />
                    <View className="flex-1 ml-4">
                      <View className="flex-row items-center">
                        <Text className="text-lg font-semibold text-gray-800">
                          {pet.name}
                        </Text>
                        {pet.is_default && (
                          <View className="ml-2 bg-[#F59245] px-2 py-0.5 rounded-full">
                            <Text className="text-xs text-white">Default</Text>
                          </View>
                        )}
                      </View>
                      <Text className="text-gray-600">{pet.type} • {pet.breed}</Text>
                      <Text className="text-gray-500 text-sm">{getAgeLabel(pet.age)}</Text>
                    </View>
                    
                    <View className="flex-col gap-2">
                      <TouchableOpacity 
                        className="p-2"
                        onPress={() => handleEditPet(pet.id)}
                      >
                        <Ionicons name="pencil" size={20} color="#666" />
                      </TouchableOpacity>
                      <TouchableOpacity 
                        className="p-2"
                        onPress={() => {
                          if (pets.length === 1) {
                            Alert.alert('Info', 'This is your only pet, so it is automatically the default.');
                          } else {
                            handleSetDefault(pet.id);
                          }
                        }}
                      >
                        <Ionicons 
                          name={pet.is_default ? "star" : "star-outline"} 
                          size={20} 
                          color={pet.is_default ? "#FFD700" : "#ccc"} 
                        />
                      </TouchableOpacity>
                      <TouchableOpacity 
                        className="p-2"
                        onPress={() => handleDeletePet(pet.id)}
                      >
                        <Ionicons name="trash" size={20} color="#F44336" />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}

                {pets.length < 5 && (
                  <TouchableOpacity 
                    className="border-2 border-dashed border-gray-300 rounded-xl p-6 items-center justify-center"
                    onPress={handleAddPet}
                  >
                    <Ionicons name="add-circle-outline" size={48} color="#999" />
                    <Text className="mt-2 text-gray-600 font-medium">Add Another Pet</Text>
                    <Text className="text-sm text-gray-400 mt-1">
                      You can add up to 5 pets
                    </Text>
                  </TouchableOpacity>
                )}
              </>
            )}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}