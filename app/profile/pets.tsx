import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const MOCK_PETS = [
  {
    id: '1',
    name: 'Max',
    type: 'Dog',
    breed: 'Golden Retriever',
    age: '2 years',
    image: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=200',
    isDefault: true,
  },
  {
    id: '2',
    name: 'Luna',
    type: 'Cat',
    breed: 'Siamese',
    age: '1 year',
    image: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=200',
    isDefault: false,
  },
];

export default function MyPetsScreen() {
  const [pets, setPets] = useState(MOCK_PETS);

  const handleAddPet = () => {
    router.push('/onboarding/pet-type');
  };

  const handleEditPet = (petId: string) => {
    Alert.alert('Edit Pet', `Edit pet ${petId}?`);
  };

  const handleDeletePet = (petId: string) => {
    Alert.alert(
      'Delete Pet',
      'Are you sure you want to delete this pet profile?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => setPets(pets.filter(p => p.id !== petId))
        },
      ]
    );
  };

  const handleSetDefault = (petId: string) => {
    setPets(pets.map(p => ({
      ...p,
      isDefault: p.id === petId,
    })));
    Alert.alert('Success', 'Default pet updated!');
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

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="p-4">
          <Text className="text-gray-600 mb-4">
            Manage your pet profiles. Swipe right on the discover page to match with other pets.
          </Text>

          {pets.map((pet) => (
            <View 
              key={pet.id} 
              className="bg-gray-50 rounded-xl p-4 mb-4 flex-row items-center"
            >
              <Image
                source={{ uri: pet.image }}
                className="w-20 h-20 rounded-full"
              />
              <View className="flex-1 ml-4">
                <View className="flex-row items-center">
                  <Text className="text-lg font-semibold text-gray-800">
                    {pet.name}
                  </Text>
                  {pet.isDefault && (
                    <View className="ml-2 bg-[#F59245] px-2 py-0.5 rounded-full">
                      <Text className="text-xs text-white">Default</Text>
                    </View>
                  )}
                </View>
                <Text className="text-gray-600">{pet.type} • {pet.breed}</Text>
                <Text className="text-gray-500 text-sm">{pet.age}</Text>
              </View>
              
              <View className="flex-col gap-2">
                <TouchableOpacity 
                  className="p-2"
                  onPress={() => handleEditPet(pet.id)}
                >
                  <Ionicons name="pencil" size={20} color="#666" />
                </TouchableOpacity>
                {!pet.isDefault && (
                  <TouchableOpacity 
                    className="p-2"
                    onPress={() => handleSetDefault(pet.id)}
                  >
                    <Ionicons name="star" size={20} color="#FFD700" />
                  </TouchableOpacity>
                )}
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
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}