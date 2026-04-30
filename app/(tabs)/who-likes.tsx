import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Dimensions,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface LikedPet {
  id: string;
  name: string;
  age: number;
  breed: string;
  image: string;
  distance: string;
  isPremium: boolean;
  likedAt: Date;
  ownerGender: 'male' | 'female';
  ownerAge: number;
}

const { width: screenWidth } = Dimensions.get('window');

// Mock data - pets who liked the user
const mockLikes: LikedPet[] = [
  {
    id: '1',
    name: 'Luna',
    age: 2,
    breed: 'Golden Retriever',
    image: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=400',
    distance: '2 km',
    isPremium: true,
    likedAt: new Date(Date.now() - 30 * 60 * 1000),
    ownerGender: 'female',
    ownerAge: 28,
  },
  {
    id: '2',
    name: 'Charlie',
    age: 3,
    breed: 'Labrador',
    image: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400',
    distance: '5 km',
    isPremium: false,
    likedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    ownerGender: 'male',
    ownerAge: 35,
  },
  {
    id: '3',
    name: 'Bella',
    age: 1,
    breed: 'French Bulldog',
    image: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=400',
    distance: '3 km',
    isPremium: true,
    likedAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
    ownerGender: 'female',
    ownerAge: 25,
  },
  {
    id: '4',
    name: 'Max',
    age: 4,
    breed: 'German Shepherd',
    image: 'https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?w=400',
    distance: '8 km',
    isPremium: false,
    likedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    ownerGender: 'male',
    ownerAge: 42,
  },
  {
    id: '5',
    name: 'Coco',
    age: 2,
    breed: 'Poodle',
    image: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400',
    distance: '1 km',
    isPremium: true,
    likedAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
    ownerGender: 'female',
    ownerAge: 31,
  },
  {
    id: '6',
    name: 'Rocky',
    age: 5,
    breed: 'Boxer',
    image: 'https://images.unsplash.com/photo-1543071220-6ee5bf71a54e?w=400',
    distance: '6 km',
    isPremium: false,
    likedAt: new Date(Date.now() - 72 * 60 * 60 * 1000),
    ownerGender: 'male',
    ownerAge: 38,
  },
];

const formatTime = (date: Date) => {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor(diff / (1000 * 60));

  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};

export default function WhoLikesYou() {
  const router = useRouter();
  const [isPremium, setIsPremium] = useState(false);
  const [likes, setLikes] = useState<LikedPet[]>(mockLikes);

  const handleUpgrade = () => {
    Alert.alert(
      'Upgrade to Premium',
      'Get unlimited access to see who liked you!',
      [
        { text: 'Maybe Later', style: 'cancel' },
        { text: 'Upgrade ($9.99/mo)', onPress: () => setIsPremium(true) },
      ]
    );
  };

  const handleLike = (pet: LikedPet) => {
    Alert.alert(
      'Super Like',
      `Send a Super Like to ${pet.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Super Like', 
          onPress: () => {
            setLikes((prev) => prev.filter((p) => p.id !== pet.id));
            Alert.alert('Sent!', `Your Super Like was sent to ${pet.name} 💖`);
          }
        },
      ]
    );
  };

  const handlePass = (petId: string) => {
    setLikes((prev) => prev.filter((p) => p.id !== petId));
  };

  const handleViewProfile = (pet: LikedPet) => {
    if (isBlurred) {
      handleUpgrade();
      return;
    }
    router.push('/extra/owner-profile');
  };

  const renderPetCard = ({ item }: { item: LikedPet }) => {
    const isBlurred = !isPremium && !item.isPremium;
    
return (
  <TouchableOpacity activeOpacity={0.9} onPress={() => handleViewProfile(item)}>
  <View className="w-1/2 px-2 mb-4">
        <View className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
          {/* Image Container */}
          <View className="relative">
            <View className={`${isBlurred ? 'overflow-hidden' : ''}`}>
              <Image
                source={{ uri: item.image }}
                className="w-full h-48"
                resizeMode="cover"
              />
              {isBlurred && (
                <View className="absolute inset-0 bg-black/60 justify-center items-center">
                  <Ionicons name="lock-closed" size={32} color="white" />
                  <Text className="text-white text-sm font-medium mt-2">Premium</Text>
                </View>
              )}
            </View>
            
            {/* Like Time Badge */}
            <View className="absolute top-2 left-2 bg-black/50 px-2 py-1 rounded-full">
              <Text className="text-white text-xs">{formatTime(item.likedAt)}</Text>
            </View>

            {/* Premium Badge */}
            {item.isPremium && (
              <View className="absolute top-2 right-2 bg-[#F59245] px-2 py-1 rounded-full flex-row items-center">
                <MaterialIcons name="star" size={12} color="white" />
                <Text className="text-white text-xs font-medium ml-1">Premium</Text>
              </View>
            )}
          </View>

          {/* Info */}
          <View className="p-3">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="font-bold text-base text-gray-900">{item.name}</Text>
                <Text className="text-sm text-gray-500">{item.breed}</Text>
              </View>
              <Text className="text-sm text-gray-400">{item.distance}</Text>
            </View>

            {/* Owner Info */}
            <View className="flex-row items-center mt-2">
              <Ionicons 
                name={item.ownerGender === 'female' ? 'female' : 'male'} 
                size={14} 
                color={item.ownerGender === 'female' ? '#ec4899' : '#3b82f6'} 
              />
              <Text className="text-xs text-gray-500 ml-1">
                {item.ownerGender === 'female' ? 'Her owner' : 'His owner'} • {item.ownerAge}
              </Text>
            </View>

            {/* Action Buttons */}
            <View className="flex-row mt-3 justify-between">
              <TouchableOpacity
                className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center"
                onPress={() => handlePass(item.id)}
              >
                <Ionicons name="close" size={22} color="#666" />
              </TouchableOpacity>
              <TouchableOpacity
                className={`w-10 h-10 rounded-full ${isBlurred ? 'bg-gray-200' : 'bg-[#F59245]'} items-center justify-center`}
                onPress={() => isBlurred ? handleUpgrade() : handleLike(item)}
                disabled={isBlurred}
              >
                <Ionicons 
                  name="heart" 
                  size={22} 
                  color={isBlurred ? '#999' : 'white'} 
                />
              </TouchableOpacity>
            </View>

            {isBlurred && (
              <TouchableOpacity
                className="mt-2 bg-gradient-to-r from-[#F59245] to-[#f27130] py-2 rounded-lg items-center"
                onPress={handleUpgrade}
              >
                <Text className="text-white text-sm font-medium">Unlock</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      {/* Header */}
      <View className="px-4 py-4 bg-white border-b border-gray-200">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity onPress={() => router.back()} className="mr-3">
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <View className="flex-1">
            <Text className="text-xl font-bold text-gray-900">Who Likes You</Text>
            <Text className="text-sm text-gray-500">{likes.length} people liked your pet</Text>
          </View>
          <TouchableOpacity 
            className={`px-3 py-1.5 rounded-full ${isPremium ? 'bg-green-100' : 'bg-[#F59245]'}`}
            onPress={() => setIsPremium(!isPremium)}
          >
            <Text className={`text-sm font-medium ${isPremium ? 'text-green-700' : 'text-white'}`}>
              {isPremium ? 'Premium' : 'Free'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Demo Notice */}
      {!isPremium && (
        <View className="mx-4 mt-3 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 flex-row items-center">
          <Ionicons name="information-circle" size={18} color="#f59e0b" />
          <Text className="text-amber-800 text-sm ml-2 flex-1">
            Tap profiles to upgrade and see who's interested!
          </Text>
        </View>
      )}

      {/* Grid */}
      <FlatList
        data={likes}
        renderItem={renderPetCard}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerClassName="p-2"
        showsVerticalScrollIndicator={false}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
        ListEmptyComponent={
          <View className="items-center justify-center py-20">
            <Ionicons name="heart-outline" size={64} color="#ddd" />
            <Text className="text-gray-500 mt-4">No likes yet</Text>
            <Text className="text-sm text-gray-400 mt-1">Keep swiping to get likes!</Text>
          </View>
        }
      />

      {/* Upgrade Banner */}
      {!isPremium && likes.length > 0 && (
        <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3">
          <TouchableOpacity
            className="bg-gradient-to-r from-[#F59245] to-[#f27130] py-3 rounded-xl items-center"
            onPress={handleUpgrade}
          >
            <Text className="text-white font-bold">See All Who Liked You</Text>
            <Text className="text-white/80 text-xs mt-0.5">Unlock Premium for $9.99/mo</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}