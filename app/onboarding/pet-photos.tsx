import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/auth.store';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Placeholder images for demo - in production, user uploads real photos
const PLACEHOLDER_IMAGES = [
 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400',
 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400',
 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=400',
 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=400',
 'https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?w=400',
];

export default function PetPhotos() {
  const { type, name, age, gender, breed, tags, description, edit, petId } = useLocalSearchParams<{
  type: string;
  name: string;
  age: string;
  gender: string;
  breed: string;
  tags: string;
  description: string;
  edit?: string;
  petId?: string;
  }>();
  
  const [images, setImages] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingInitialImages, setLoadingInitialImages] = useState(false);
  const isEditMode = edit === 'true';

  // Load existing images when in edit mode
  useEffect(() => {
    const loadExistingImages = async () => {
      if (isEditMode && petId) {
        setLoadingInitialImages(true);
        const { data: pet } = await supabase
          .from('pets')
          .select('photos')
          .eq('id', petId)
          .single();
        
        if (pet?.photos && pet.photos.length > 0) {
          setImages(pet.photos);
        }
        setLoadingInitialImages(false);
      }
    };
    loadExistingImages();
  }, [isEditMode, petId]);

 const handleAddPhoto = async () => {
  if (images.length >= 5) {
   Alert.alert('Limit Reached', 'You can add up to 5 photos');
   return;
  }

  // Request permission
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') {
   Alert.alert('Permission Required', 'Please allow access to your photo library');
   return;
  }

  // Launch image picker
  const result = await ImagePicker.launchImageLibraryAsync({
   mediaTypes: ['images'],
   allowsEditing: true,
   aspect: [4, 3],
   quality: 0.8,
  });

  if (!result.canceled && result.assets[0]) {
   setImages(prev => [...prev, result.assets[0].uri]);
  }
 };

 const handleUseDemoPhotos = () => {
  // For demo: add some placeholder images
  const demos = PLACEHOLDER_IMAGES.slice(0, 3);
  setImages(demos);
 };

 const handleRemoveImage = (index: number) => {
  setImages(prev => prev.filter((_, i) => i !== index));
 };

const handleComplete = async () => {
    setIsSubmitting(true);
    
    // For demo: use placeholder if no images
    const finalImages = images.length > 0 ? images : PLACEHOLDER_IMAGES.slice(0, 1);

    try {
      const { supabase } = await import('@/lib/supabase');
      const user = useAuthStore.getState().user;
      
      if (!user) {
        Alert.alert('Error', 'Please sign in again.');
        setIsSubmitting(false);
        return;
      }

      if (isEditMode && petId) {
        // Convert comma-separated tags to PostgreSQL array format
        const tagsArray = tags && typeof tags === 'string'
          ? `{${tags.split(',').map((t: string) => t.trim()).filter((t: string) => t).join(',')}}`
          : '{}';

        // Update existing pet
        const { error } = await supabase
          .from('pets')
          .update({
            name: name || '',
            type: type || 'Other',
            age: parseInt(age) || 1,
            gender: gender || 'male',
            breed: breed || 'Not specified',
            personality_tags: tagsArray,
            description: description || '',
            photos: finalImages,
          })
          .eq('id', petId);

        if (error) {
          console.error('Error updating pet:', error);
          Alert.alert('Error', 'Failed to update pet profile. Please try again.');
          setIsSubmitting(false);
          return;
        }

        Alert.alert('Success', 'Pet profile updated!');
        router.replace('/profile/pets');
      } else {
        // Create new pet (onboarding flow)
        const store = useAuthStore.getState();
        const { savePet } = store;
        const { error } = await savePet({
          name: name || '',
          type: type || 'Other',
          age: age || 'Adult',
          gender: gender || 'male',
          breed: breed || 'Not specified',
          tags: tags || '',
          description: description || '',
          images: finalImages,
        });

        if (error) {
          console.error('Error saving pet:', error);
          Alert.alert('Error', 'Failed to save pet profile. Please try again.');
          setIsSubmitting(false);
          return;
        }

        // Navigate to explore (main app)
        router.replace('/(tabs)/explore');
      }
   } catch (error) {
    console.error('Error completing onboarding:', error);
    Alert.alert('Error', 'Something went wrong. Please try again.');
    setIsSubmitting(false);
  }
  };

 return (
    <SafeAreaView className="flex-1 bg-white">
      {loadingInitialImages ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#F59245" />
        </View>
      ) : (
        <>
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
              {edit === 'true' ? `Update ${name}'s photos` : `Add photos of ${name}`}
            </Text>
            <Text className="text-gray-500 mb-6">
              Add up to 5 photos to help others recognize your pet
            </Text>

            {/* Photo Grid */}
            <View className="flex-row flex-wrap gap-3 justify-center">
              {images.map((uri, index) => (
                <View key={index} className="relative">
                  <Image
                    source={{ uri }}
                    className="w-[47%] aspect-square rounded-2xl"
                    resizeMode="cover"
                  />
                  <Pressable
                    onPress={() => handleRemoveImage(index)}
                    className="absolute top-2 right-2 w-8 h-8 bg-black/50 rounded-full items-center justify-center"
                  >
                    <MaterialIcons name="close" size={18} color="white" />
                  </Pressable>
                  {index === 0 && (
                    <View className="absolute bottom-2 left-2 bg-[#F59245] px-2 py-1 rounded-full">
                      <Text className="text-white text-xs font-medium">Primary</Text>
                    </View>
                  )}
                </View>
              ))}

              {/* Add Photo Button */}
              {images.length < 5 && (
                <Pressable
                  onPress={handleAddPhoto}
                  className="w-[47%] aspect-square rounded-2xl border-2 border-dashed border-gray-300 items-center justify-center"
                >
                  <MaterialIcons name="add-a-photo" size={40} color="#9CA3AF" />
                  <Text className="text-gray-500 mt-2">Add Photo</Text>
                </Pressable>
              )}
            </View>

            {/* Demo Button */}
            {images.length === 0 && (
              <Pressable
                onPress={handleUseDemoPhotos}
                className="mt-6 py-3 border border-[#F59245] rounded-full items-center"
              >
                <Text className="text-[#F59245] font-medium">Use Demo Photos</Text>
              </Pressable>
            )}

            {/* Tips */}
            <View className="mt-8 p-4 bg-gray-50 rounded-xl">
              <Text className="font-semibold text-gray-700 mb-2">Photo Tips</Text>
              <Text className="text-gray-500 text-sm">• Use natural lighting</Text>
              <Text className="text-gray-500 text-sm">• Show your pet's face clearly</Text>
              <Text className="text-gray-500 text-sm">• Add photos from different angles</Text>
              <Text className="text-gray-500 text-sm">• First photo will be the main image</Text>
            </View>

            {/* Spacing */}
            <View className="h-24" />
          </ScrollView>

          {/* Bottom Button */}
          <View className="absolute bottom-0 left-0 right-0 px-6 pb-6 bg-white">
            <Pressable
              onPress={handleComplete}
              disabled={isSubmitting}
              className={`py-4 rounded-full items-center ${
                isSubmitting ? 'bg-gray-300' : 'bg-[#F59245]'
              }`}
            >
              <Text className="text-lg font-bold text-white">
                {isSubmitting 
                  ? (isEditMode ? 'Updating...' : 'Creating Profile...') 
                  : (isEditMode ? 'Update Profile' : 'Complete Profile')}
              </Text>
            </Pressable>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}