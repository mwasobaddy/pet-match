import { supabase } from '@/lib/supabase';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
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

const formatTime = (date: Date) => {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor(diff / (1000 * 60));

  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};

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

export default function WhoLikesYou() {
  const [isPremium, setIsPremium] = useState(false);
  const [likes, setLikes] = useState<LikedPet[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch likes from database
    const fetchLikes = async () => {
      try {
        // First fetch the likes
        const { data: likesData, error: likesError } = await supabase
          .from('likes')
          .select('*')
          .order('created_at', { ascending: false });
        
        if (likesError) {
          console.log('Error fetching likes:', likesError.message);
          setLikes([]);
          setLoading(false);
          return;
        }
        
        if (likesData && likesData.length > 0) {
          // Get unique pet IDs from likes
          const petIds = [...new Set(likesData.map(l => l.liked_pet_id))];
          
          // Fetch pet details separately
          const { data: petsData } = await supabase
            .from('pets')
            .select('id, name, age, breed, photos')
            .in('id', petIds);
          
          // Create a map of pet details
          const petMap = new Map();
          petsData?.forEach(pet => {
            petMap.set(pet.id, pet);
          });
          
          // Transform database data to match our interface
          const transformedLikes = likesData.map((like: any) => {
            const pet = petMap.get(like.liked_pet_id);
            return {
              id: like.id,
              name: pet?.name || 'Unknown',
              age: pet?.age || 1,
              breed: pet?.breed || 'Unknown',
              image: pet?.photos?.[0] || 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=400',
              distance: '1 km',
              isPremium: false,
              likedAt: new Date(like.created_at),
              ownerGender: 'male' as const,
              ownerAge: 25
            };
          });
          setLikes(transformedLikes);
        } else {
          setLikes([]);
        }
      } catch (error) {
        console.error('Error fetching likes:', error);
        setLikes([]);
      } finally {
        setLoading(false);
      }
    };

    fetchLikes();
  }, []);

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
    if (!isPremium && !pet.isPremium) {
      handleUpgrade();
      return;
    }
    router.push('/extra/owner-profile');
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={['top']}>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#F59245" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      {/* Header */}
      <View className="bg-white px-4 py-4 border-b border-gray-100">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center flex-1">
            <View>
              <Text className="text-xl font-bold text-gray-900">Who Likes You</Text>
              <Text className="text-xs text-gray-500">{likes.length} {likes.length === 1 ? 'pet' : 'pets'} interested</Text>
            </View>
          </View>
          <View className="flex-row items-center gap-2">
            <View className={`px-3 py-1.5 rounded-full ${isPremium ? 'bg-amber-100' : 'bg-gray-100'}`}>
              <Text className={`text-xs font-semibold ${isPremium ? 'text-amber-600' : 'text-gray-500'}`}>
                {isPremium ? 'Premium' : 'Free Plan'}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Stats Banner */}
      <View className="mx-4 mt-3 bg-white rounded-xl shadow-sm border border-gray-100 p-3">
        <View className="flex-row justify-around">
          <View className="items-center">
            <Text className="text-xl font-bold text-[#F59245]">{likes.length}</Text>
            <Text className="text-xs text-gray-500">Total Likes</Text>
          </View>
          <View className="w-px bg-gray-200" />
          <View className="items-center">
            <Text className="text-xl font-bold text-green-500">{likes.filter(l => l.isPremium).length}</Text>
            <Text className="text-xs text-gray-500">Premium</Text>
          </View>
          <View className="w-px bg-gray-200" />
          <View className="items-center">
            <Text className="text-xl font-bold text-blue-500">0</Text>
            <Text className="text-xs text-gray-500">Matches</Text>
          </View>
        </View>
      </View>

      {/* Grid */}
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="flex-row flex-wrap px-2 py-2">
          {likes.map((pet) => {
            const isBlurred = !isPremium && !pet.isPremium;
            return (
              <TouchableOpacity 
                key={pet.id} 
                activeOpacity={0.9} 
                onPress={() => handleViewProfile(pet)}
                className="w-1/2 px-2 mb-3"
              >
                <View className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
                  {/* Image Container */}
                  <View className="relative">
                    <Image
                      source={{ uri: pet.image }}
                      className="w-full h-36"
                      resizeMode="cover"
                    />
                    {isBlurred && (
                      <View className="absolute inset-0 bg-black/70 justify-center items-center">
                        <View className="bg-white/20 w-12 h-12 rounded-full items-center justify-center mb-1">
                          <Ionicons name="lock-closed" size={20} color="white" />
                        </View>
                        <Text className="text-white text-xs font-medium">Unlock</Text>
                      </View>
                    )}
                    
                    {/* Like Time Badge */}
                    <View className="absolute top-2 left-2 bg-black/60 px-2 py-0.5 rounded-full">
                      <Text className="text-white text-[10px] font-medium">{formatTime(pet.likedAt)}</Text>
                    </View>

                    {/* Premium Badge */}
                    {pet.isPremium && (
                      <View className="absolute top-2 right-2 bg-amber-400 px-2 py-0.5 rounded-full flex-row items-center">
                        <MaterialIcons name="star" size={10} color="white" />
                        <Text className="text-white text-[10px] font-medium ml-0.5">VIP</Text>
                      </View>
                    )}
                  </View>

                  {/* Info */}
                  <View className="p-2.5">
                    <View className="flex-row items-center justify-between">
                      <View className="flex-1">
                        <Text className="font-semibold text-sm text-gray-900" numberOfLines={1}>{pet.name}</Text>
                        <Text className="text-xs text-gray-500">{pet.breed}</Text>
                      </View>
                      <Text className="text-xs text-gray-400 ml-1">{pet.distance}</Text>
                    </View>

                    {/* Owner Info */}
                    <View className="flex-row items-center mt-1.5">
                      <View className={`w-5 h-5 rounded-full items-center justify-center ${pet.ownerGender === 'female' ? 'bg-pink-100' : 'bg-blue-100'}`}>
                        <Ionicons 
                          name={pet.ownerGender === 'female' ? 'female' : 'male'} 
                          size={10} 
                          color={pet.ownerGender === 'female' ? '#ec4899' : '#3b82f6'} 
                        />
                      </View>
                      <Text className="text-[10px] text-gray-400 ml-1">
                        {pet.ownerGender === 'female' ? 'Her' : 'His'} owner • {pet.ownerAge}
                      </Text>
                    </View>

                    {/* Action Buttons */}
                    {!isBlurred && (
                      <View className="flex-row mt-2 justify-between">
                        <TouchableOpacity
                          className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center"
                          onPress={() => handlePass(pet.id)}
                        >
                          <Ionicons name="close" size={16} color="#6b7280" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          className="w-8 h-8 rounded-full bg-[#F59245] items-center justify-center"
                          onPress={() => handleLike(pet)}
                        >
                          <Ionicons name="heart" size={16} color="white" />
                        </TouchableOpacity>
                      </View>
                    )}

                    {isBlurred && (
                      <TouchableOpacity
                        className="mt-2 bg-gray-100 py-1.5 rounded-lg items-center"
                        onPress={handleUpgrade}
                      >
                        <Text className="text-xs font-medium text-gray-600">Unlock</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
        
        {/* Empty State */}
        {likes.length === 0 && (
          <View className="items-center justify-center py-20">
            <Ionicons name="heart-outline" size={64} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 font-medium">No likes yet</Text>
            <Text className="text-sm text-gray-400 mt-1">Keep swiping to get likes!</Text>
          </View>
        )}
        
        <View className="h-20" />
      </ScrollView>

      {/* Upgrade Banner */}
      {!isPremium && likes.length > 0 && (
        <View className="absolute top-[50%] left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 pb-4">
          <TouchableOpacity
            className="bg-gradient-to-r from-[#F59245] to-[#f27130] py-3 rounded-xl items-center"
            onPress={handleUpgrade}
          >
            <Text className="text-white font-semibold">See All Who Liked You</Text>
            <Text className="text-white/70 text-xs mt-0.5">Unlock Premium for $9.99/mo</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}