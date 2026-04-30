import { useState } from 'react';
import { View, Text, Pressable, Dimensions, Modal, Image } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons/MaterialCommunityIcons';
import Animated, { 
  FadeIn, 
  FadeOut, 
  ZoomIn, 
  SlideInDown,
  useAnimatedStyle,
  withSpring,
  useSharedValue,
  withSequence,
  withDelay
} from 'react-native-reanimated';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');

interface MatchModalProps {
  visible: boolean;
  matchedPet: {
    id: string;
    name: string;
    type: string;
    breed: string;
    age: number;
    image: string;
    owner: string;
  } | null;
  onClose: () => void;
}

// Conversation starter suggestions (from backend configurable)
const SUGGESTED_OPENERS = [
  "Hi! Your pet is adorable! 🐾",
  "Looks like we have something in common!",
  "Hello! Would love to chat about our pets!",
  "Hey there! Your pet is so cute!",
];

export default function MatchModal({ visible, matchedPet, onClose }: MatchModalProps) {
  const [selectedOpener, setSelectedOpener] = useState<string | null>(null);
  
  if (!matchedPet) return null;

  const handleStartChat = () => {
    // Navigate to chat - in production, pass match ID
    router.push('/(tabs)/chat');
    onClose();
  };

  const handleSendOpener = (message: string) => {
    setSelectedOpener(message);
    // In production: send message and navigate to chat
    router.push('/(tabs)/chat');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <View className="flex-1">
        {/* Background Overlay */}
        <Animated.View 
          entering={FadeIn.duration(300)} 
          exiting={FadeOut.duration(200)}
          className="absolute inset-0 bg-black/80"
        />
        
        {/* Content */}
        <Animated.View 
          entering={ZoomIn.springify().damping(15)}
          className="flex-1 justify-center items-center px-6"
        >
          {/* Celebration Header */}
          <Animated.View 
            entering={SlideInDown.delay(200).springify()}
            className="items-center mb-8"
          >
            <Text className="text-5xl font-bold text-white mb-2">
              It's a Match! 💕
            </Text>
            <Text className="text-white/80 text-lg text-center">
              You and {matchedPet.owner} liked each other
            </Text>
          </Animated.View>

          {/* Matched Pet Card */}
          <Animated.View 
            entering={ZoomIn.delay(300).springify()}
            className="w-full max-w-sm"
          >
            <View className="bg-white rounded-3xl overflow-hidden shadow-2xl">
              <Image
                source={{ uri: matchedPet.image }}
                className="w-full h-72 object-cover"
                resizeMode="cover"
              />
              <View className="p-5">
                <View className="flex-row items-center justify-between">
                  <View>
                    <Text className="text-2xl font-bold text-gray-800">
                      {matchedPet.name}
                    </Text>
                    <Text className="text-gray-500">
                      {matchedPet.breed} • {matchedPet.age} years old
                    </Text>
                  </View>
                  <View className="bg-[#F59245]/10 px-3 py-1 rounded-full">
                    <Text className="text-[#F59245] font-medium">
                      {matchedPet.type}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </Animated.View>

          {/* Suggested Openers */}
          <Animated.View 
            entering={SlideInDown.delay(400).springify()}
            className="w-full max-w-sm mt-6"
          >
            <Text className="text-white font-semibold mb-3 text-center">
              Send a message to break the ice 💬
            </Text>
            <View className="gap-2">
              {SUGGESTED_OPENERS.map((opener, index) => (
                <Pressable
                  key={index}
                  onPress={() => handleSendOpener(opener)}
                  className="bg-white/10 border border-white/20 rounded-xl py-3 px-4"
                >
                  <Text className="text-white text-center">
                    {opener}
                  </Text>
                </Pressable>
              ))}
            </View>
          </Animated.View>

          {/* Start Chat Button */}
          <Animated.View 
            entering={SlideInDown.delay(500).springify()}
            className="w-full max-w-sm mt-6"
          >
            <Pressable
              onPress={handleStartChat}
              className="bg-[#F59245] py-4 rounded-full items-center shadow-lg"
            >
              <Text className="text-white text-lg font-bold">
                Start Chat
              </Text>
            </Pressable>
            
            {/* Skip for now */}
            <Pressable 
              onPress={onClose}
              className="mt-4 py-3"
            >
              <Text className="text-white/60 text-center">
                Maybe later
              </Text>
            </Pressable>
          </Animated.View>
        </Animated.View>
      </View>
    </Modal>
  );
}

// Helper function to simulate match (for demo purposes)
// In production, this would be triggered by WebSocket/API response
export function simulateMatch(): { 
  id: string; 
  name: string; 
  type: string; 
  breed: string; 
  age: number; 
  image: string; 
  owner: string;
} {
  const matches = [
    { id: '101', name: 'Coco', type: 'Dog', breed: 'Poodle', age: 2, image: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800', owner: 'Alex' },
    { id: '102', name: 'Milo', type: 'Cat', breed: 'British Shorthair', age: 3, image: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=800', owner: 'Jordan' },
    { id: '103', name: 'Rocky', type: 'Dog', breed: 'Bulldog', age: 4, image: 'https://images.unsplash.com/photo-1517849845537-4d257902454a?w=800', owner: 'Taylor' },
  ];
  return matches[Math.floor(Math.random() * matches.length)];
}