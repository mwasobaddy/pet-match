import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const CREDIT_PACKS = [
  {
    id: 'starter',
    credits: 10,
    price: '$0.99',
    bonus: 0,
    popular: false,
  },
  {
    id: 'small',
    credits: 30,
    price: '$2.99',
    bonus: 3,
    popular: false,
  },
  {
    id: 'medium',
    credits: 60,
    price: '$4.99',
    bonus: 10,
    popular: true,
  },
  {
    id: 'large',
    credits: 150,
    price: '$9.99',
    bonus: 30,
    popular: false,
  },
  {
    id: 'mega',
    credits: 300,
    price: '$19.99',
    bonus: 75,
    popular: false,
  },
];

const USAGE_OPTIONS = [
  { id: 'superlike', name: 'Super Like', icon: 'star', credits: 1 },
  { id: 'boost', name: 'Boost', credits: 5 },
  { id: 'gift', name: 'Virtual Gift', credits: '5-1000' },
];

export default function CreditsScreen() {
  const [selectedPack, setSelectedPack] = useState('medium');

  const handlePurchase = () => {
    const pack = CREDIT_PACKS.find(p => p.id === selectedPack);
    Alert.alert(
      'Purchase Credits',
      `Buy ${pack?.credits} credits for ${pack?.price}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Buy', 
          onPress: () => Alert.alert('Success', 'Credits purchased successfully!')
        },
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-200">
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-gray-800">Buy Credits</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Current Balance */}
        <View className="bg-gradient-to-r from-[#F59245] to-orange-400 p-6">
          <Text className="text-white/80 text-sm">Your Balance</Text>
          <View className="flex-row items-center mt-1">
            <Ionicons name="diamond" size={32} color="white" />
            <Text className="text-4xl font-bold text-white ml-2">50</Text>
          </View>
          <Text className="text-white/80 text-sm mt-2">credits available</Text>
        </View>

        {/* Credit Usage Info */}
        <View className="p-4">
          <Text className="text-lg font-bold text-gray-800 mb-3">What can you use credits for?</Text>
          <View className="space-y-2">
            {USAGE_OPTIONS.map((option) => (
              <View key={option.id} className="flex-row items-center bg-gray-50 p-3 rounded-lg">
                <View className="w-10 h-10 bg-[#F59245] rounded-full items-center justify-center">
                  <Ionicons name={option.icon as any} size={20} color="white" />
                </View>
                <View className="ml-3 flex-1">
                  <Text className="font-medium text-gray-800">{option.name}</Text>
                  <Text className="text-sm text-gray-500">{option.credits} credit(s)</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Credit Packs */}
        <View className="px-4 pb-8">
          <Text className="text-lg font-bold text-gray-800 mb-3">Choose a Pack</Text>
          
          <View className="flex-row flex-wrap justify-between">
            {CREDIT_PACKS.map((pack) => (
              <TouchableOpacity
                key={pack.id}
                className={`w-[48%] rounded-xl p-4 mb-3 border-2 ${
                  selectedPack === pack.id 
                    ? 'border-[#F59245] bg-orange-50' 
                    : 'border-gray-200 bg-white'
                }`}
                onPress={() => setSelectedPack(pack.id)}
              >
                {pack.popular && (
                  <View className="absolute -top-2 -right-2 bg-[#F59245] w-8 h-8 rounded-full items-center justify-center">
                    <Ionicons name="star" size={14} color="white" />
                  </View>
                )}
                
                <Text className="text-2xl font-bold text-gray-800">{pack.credits}</Text>
                <Text className="text-gray-500 text-sm">credits</Text>
                
                {pack.bonus > 0 && (
                  <View className="mt-2 bg-green-100 px-2 py-0.5 rounded-full self-start">
                    <Text className="text-xs text-green-700">+{pack.bonus} bonus</Text>
                  </View>
                )}
                
                <Text className="text-xl font-bold text-[#F59245] mt-2">{pack.price}</Text>
                
                {selectedPack === pack.id && (
                  <View className="mt-2 flex-row items-center justify-center">
                    <Ionicons name="checkmark-circle" size={16} color="#F59245" />
                    <Text className="ml-1 text-xs text-[#F59245]">Selected</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* Purchase Button */}
          <TouchableOpacity
            className="bg-[#F59245] py-4 rounded-xl items-center mt-4"
            onPress={handlePurchase}
          >
            <Text className="text-white font-bold text-lg">
              Purchase {CREDIT_PACKS.find(p => p.id === selectedPack)?.credits} Credits
            </Text>
          </TouchableOpacity>
          
          <Text className="text-center text-gray-400 text-xs mt-3">
            Credits never expire. Subscription credits are used first.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}