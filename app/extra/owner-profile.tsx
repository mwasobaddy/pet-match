import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Dimensions,
  Image,
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface OwnerProfile {
  id: string;
  petId: string;
  petName: string;
  petImage: string;
  petAge: number;
  petBreed: string;
  ownerName: string;
  ownerAge: number;
  ownerGender: 'male' | 'female';
  ownerBio: string;
  ownerLocation: string;
  distance: string;
  photos: string[];
  isPremium: boolean;
  likedAt: Date;
  isLiked: boolean;
  isSuperLiked: boolean;
}

const { width: screenWidth } = Dimensions.get('window');

const mockOwnerProfile: OwnerProfile = {
  id: '1',
  petId: '1',
  petName: 'Luna',
  petImage: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=400',
  petAge: 2,
  petBreed: 'Golden Retriever',
  ownerName: 'Sarah',
  ownerAge: 28,
  ownerGender: 'female',
  ownerBio: 'Dog lover 🐕 Weekend hiker & beach goer. Looking for playdate buddies for Luna!',
  ownerLocation: 'San Francisco, CA',
  distance: '2 km',
  photos: [
    'https://images.unsplash.com/photo-1552053831-71594a27632d?w=400',
    'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400',
    'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=400',
  ],
  isPremium: false,
  likedAt: new Date(Date.now() - 30 * 60 * 1000),
  isLiked: false,
  isSuperLiked: false,
};

export default function OwnerProfileUnlock() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [isPremium, setIsPremium] = useState(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const [profile] = useState<OwnerProfile>(mockOwnerProfile);

  const isUnlocked = isPremium || profile.isPremium;

  const handleUpgrade = () => {
    setShowSubscriptionModal(true);
  };

  const handleSubscribe = (plan: 'monthly' | 'yearly') => {
    Alert.alert(
      'Confirm Subscription',
      plan === 'monthly' 
        ? 'Subscribe to Premium for $9.99/month?' 
        : 'Subscribe to Premium for $79.99/year? (Save 33%)',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Subscribe', 
          onPress: () => {
            setIsPremium(true);
            setShowSubscriptionModal(false);
            Alert.alert('Welcome to Premium! 🎉', 'You can now see who liked you and unlock owner profiles.');
          }
        },
      ]
    );
  };

  const handleLike = () => {
    if (!isUnlocked) {
      handleUpgrade();
      return;
    }
    Alert.alert('Like', `You liked ${profile.ownerName}!`, [
      { text: 'OK' }
    ]);
  };

  const handleSuperLike = () => {
    if (!isUnlocked) {
      handleUpgrade();
      return;
    }
    Alert.alert('Super Like', `You super liked ${profile.ownerName}! 💖`, [
      { text: 'OK' }
    ]);
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));

    if (minutes < 60) return `${minutes} minutes ago`;
    if (hours < 24) return `${hours} hours ago`;
    return `${Math.floor(hours / 24)} days ago`;
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3 bg-white border-b border-gray-200">
        <TouchableOpacity onPress={() => router.back()} className="p-2 -ml-2">
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text className="text-lg font-semibold text-gray-900">Owner Profile</Text>
        <TouchableOpacity 
          onPress={() => setIsPremium(!isPremium)}
          className={`px-3 py-1 rounded-full ${isPremium ? 'bg-green-100' : 'bg-gray-100'}`}
        >
          <Text className={`text-sm font-medium ${isPremium ? 'text-green-700' : 'text-gray-600'}`}>
            {isPremium ? 'Premium' : 'Free'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Pet Photo Carousel */}
        <View className="relative">
          <ScrollView 
            horizontal 
            pagingEnabled 
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const index = Math.round(e.nativeEvent.contentOffset.x / screenWidth);
              setSelectedPhotoIndex(index);
            }}
          >
            {profile.photos.map((photo, index) => (
              <View key={index} className="relative">
                <Image
                  source={{ uri: photo }}
                  style={{ width: screenWidth, height: screenWidth * 0.9 }}
                  resizeMode="cover"
                />
                {!isUnlocked && (
                  <View className="absolute inset-0 bg-black/50 justify-center items-center">
                    <View className="bg-white/20 p-6 rounded-full">
                      <Ionicons name="lock-closed" size={48} color="white" />
                    </View>
                  </View>
                )}
              </View>
            ))}
          </ScrollView>
          
          {/* Photo Indicators */}
          <View className="absolute bottom-4 left-0 right-0 flex-row justify-center">
            {profile.photos.map((_, index) => (
              <View
                key={index}
                className={`w-2 h-2 rounded-full mx-1 ${
                  index === selectedPhotoIndex ? 'bg-white' : 'bg-white/50'
                }`}
              />
            ))}
          </View>

          {/* Premium Badge */}
          {profile.isPremium && (
            <View className="absolute top-4 right-4 bg-[#F59245] px-3 py-1.5 rounded-full flex-row items-center">
              <MaterialIcons name="star" size={14} color="white" />
              <Text className="text-white text-sm font-medium ml-1">Premium</Text>
            </View>
          )}
        </View>

        {/* Pet Info */}
        <View className="px-4 py-4 border-b border-gray-100">
          <View className="flex-row items-start justify-between">
            <View>
              <Text className="text-2xl font-bold text-gray-900">{profile.petName}</Text>
              <Text className="text-base text-gray-600">{profile.petBreed} • {profile.petAge} yrs</Text>
            </View>
            <View className="flex-row items-center bg-gray-100 px-3 py-1.5 rounded-full">
              <Ionicons name="location-sharp" size={16} color="#666" />
              <Text className="text-gray-600 ml-1">{profile.distance}</Text>
            </View>
          </View>
        </View>

        {/* Owner Section */}
        <View className="px-4 py-4 border-b border-gray-100">
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center">
              <Text className="text-lg font-semibold text-gray-900">Owner</Text>
              {!isUnlocked && (
                <View className="ml-2 bg-amber-100 px-2 py-0.5 rounded-full">
                  <Text className="text-amber-700 text-xs">🔒 Locked</Text>
                </View>
              )}
            </View>
            <Text className="text-sm text-gray-500">Liked {formatTime(profile.likedAt)}</Text>
          </View>

          {isUnlocked ? (
            <View>
              <View className="flex-row items-center">
                <View className="w-16 h-16 rounded-full bg-gray-200 items-center justify-center">
                  <Ionicons name="person" size={32} color="#999" />
                </View>
                <View className="ml-4 flex-1">
                  <Text className="text-xl font-bold text-gray-900">
                    {profile.ownerName}, {profile.ownerAge}
                  </Text>
                  <View className="flex-row items-center mt-1">
                    <Ionicons 
                      name={profile.ownerGender === 'female' ? 'female' : 'male'} 
                      size={16} 
                      color={profile.ownerGender === 'female' ? '#ec4899' : '#3b82f6'} 
                    />
                    <Text className="text-gray-600 ml-1">{profile.ownerGender === 'female' ? 'She/Her' : 'He/His'}</Text>
                  </View>
                </View>
              </View>

              <View className="flex-row items-center mt-3 text-gray-600">
                <Ionicons name="location-sharp" size={16} color="#666" />
                <Text className="text-gray-600 ml-1">{profile.ownerLocation}</Text>
              </View>

              <Text className="text-gray-700 mt-4 leading-relaxed">{profile.ownerBio}</Text>
            </View>
          ) : (
            <View className="items-center py-6">
              <View className="w-20 h-20 rounded-full bg-gray-100 items-center justify-center mb-3">
                <Ionicons name="person" size={40} color="#ccc" />
              </View>
              <Text className="text-gray-500 font-medium">Owner details hidden</Text>
              <Text className="text-gray-400 text-sm mt-1 text-center">
                Upgrade to Premium to see who's behind the pet profile
              </Text>
              <TouchableOpacity
                className="mt-4 bg-gradient-to-r from-[#F59245] to-[#f27130] px-6 py-2.5 rounded-full"
                onPress={handleUpgrade}
              >
                <Text className="text-white font-semibold">Unlock Owner Profile</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Premium Features List */}
        {!isUnlocked && (
          <View className="px-4 py-4">
            <Text className="text-base font-semibold text-gray-900 mb-3">Premium includes:</Text>
            {[
              { icon: 'eye', text: 'See who liked you' },
              { icon: 'person', text: 'Unlock owner profiles' },
              { icon: 'chatbubbles', text: 'Unlimited likes & messages' },
              { icon: 'globe', text: 'See worldwide matches' },
              { icon: 'arrow-up', text: 'Get 5 Super Likes per day' },
            ].map((feature, index) => (
              <View key={index} className="flex-row items-center py-2">
                <View className="w-8 h-8 rounded-full bg-[#F59245]/10 items-center justify-center">
                  <Ionicons name={feature.icon as any} size={16} color="#F59245" />
                </View>
                <Text className="text-gray-600 ml-3">{feature.text}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Action Buttons */}
      <View className="px-4 py-4 bg-white border-t border-gray-200">
        <View className="flex-row justify-center items-center">
          <TouchableOpacity
            className="w-14 h-14 rounded-full bg-gray-100 items-center justify-center"
            onPress={() => isUnlocked ? router.back() : handleUpgrade()}
          >
            <Ionicons name="close" size={28} color="#666" />
          </TouchableOpacity>

          <TouchableOpacity
            className={`mx-6 w-16 h-16 rounded-full items-center justify-center ${
              isUnlocked ? 'bg-[#F59245]' : 'bg-gray-200'
            }`}
            onPress={isUnlocked ? handleSuperLike : handleUpgrade}
          >
            <Ionicons 
              name="star" 
              size={28} 
              color={isUnlocked ? 'white' : '#999'} 
            />
          </TouchableOpacity>

          <TouchableOpacity
            className={`w-14 h-14 rounded-full items-center justify-center ${
              isUnlocked ? 'bg-[#F59245]' : 'bg-gray-200'
            }`}
            onPress={isUnlocked ? handleLike : handleUpgrade}
          >
            <Ionicons 
              name="heart" 
              size={28} 
              color={isUnlocked ? 'white' : '#999'} 
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Subscription Modal */}
      <Modal
        visible={showSubscriptionModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowSubscriptionModal(false)}
      >
        <View className="flex-1 bg-black/60 justify-end">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-2xl font-bold text-gray-900">Go Premium</Text>
              <TouchableOpacity 
                onPress={() => setShowSubscriptionModal(false)}
                className="p-2"
              >
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <View className="bg-gradient-to-r from-[#F59245] to-[#f27130] rounded-2xl p-4 mb-4">
              <Text className="text-white font-bold text-lg">Best Value 🔥</Text>
              <Text className="text-white/80 text-sm">Save 33% with yearly plan</Text>
            </View>

            <TouchableOpacity
              className="border-2 border-[#F59245] rounded-2xl p-4 mb-3"
              onPress={() => handleSubscribe('monthly')}
            >
              <View className="flex-row justify-between items-center">
                <View>
                  <Text className="font-semibold text-gray-900">Monthly</Text>
                  <Text className="text-sm text-gray-500">Billed monthly</Text>
                </View>
                <Text className="text-xl font-bold text-[#F59245]">$9.99</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              className="bg-[#F59245] rounded-2xl p-4 mb-4"
              onPress={() => handleSubscribe('yearly')}
            >
              <View className="flex-row justify-between items-center">
                <View>
                  <Text className="font-semibold text-white">Yearly</Text>
                  <Text className="text-sm text-white/80">Billed annually</Text>
                </View>
                <View className="text-right">
                  <Text className="text-2xl font-bold text-white">$79.99</Text>
                  <Text className="text-white/80 text-xs">$6.67/mo</Text>
                </View>
              </View>
            </TouchableOpacity>

            <Text className="text-center text-gray-400 text-sm">
              Cancel anytime. Auto-renews unless canceled.
            </Text>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}