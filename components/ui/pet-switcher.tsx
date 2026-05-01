import React from 'react';
import { View, Text, TouchableOpacity, Image, Modal, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

interface Pet {
  id: string;
  name: string;
  type: string;
  photos: string[];
  is_default: boolean;
}

interface PetSwitcherProps {
  pets: Pet[];
  selectedPet: Pet | null;
  onSelectPet: (pet: Pet) => void;
  visible: boolean;
  onClose: () => void;
}

export default function PetSwitcher({ pets, selectedPet, onSelectPet, visible, onClose }: PetSwitcherProps) {
  const getPetImage = (pet: Pet): string => {
    if (pet.photos && pet.photos.length > 0) {
      return pet.photos[0];
    }
    return 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=200';
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable className="flex-1 bg-black/50" onPress={onClose}>
        <SafeAreaView className="flex-1 justify-end">
          <View className="bg-white rounded-t-3xl p-6 pb-10">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-xl font-bold text-gray-800">Switch Pet</Text>
              <TouchableOpacity onPress={onClose}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <Text className="text-gray-500 text-sm mb-4">
              Select which pet you want to match with
            </Text>

            {pets.map((pet) => (
              <TouchableOpacity
                key={pet.id}
                className={`flex-row items-center p-4 rounded-xl mb-3 ${
                  selectedPet?.id === pet.id 
                    ? 'bg-[#F59245]/10 border-2 border-[#F59245]' 
                    : 'bg-gray-50 border-2 border-transparent'
                }`}
                onPress={() => {
                  onSelectPet(pet);
                  onClose();
                }}
              >
                <Image
                  source={{ uri: getPetImage(pet) }}
                  className="w-14 h-14 rounded-full"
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
                  <Text className="text-gray-500 text-sm">{pet.type}</Text>
                </View>
                {selectedPet?.id === pet.id && (
                  <Ionicons name="checkmark-circle" size={24} color="#F59245" />
                )}
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              className="mt-4 py-3 border border-dashed border-gray-300 rounded-xl items-center"
              onPress={() => {
                onClose();
                router.push('/onboarding/pet-type');
              }}
            >
              <Text className="text-gray-500">Add a new pet</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Pressable>
    </Modal>
  );
}