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

const SUBSCRIPTION_PLANS = [
  {
    id: 'weekly',
    name: 'Weekly',
    price: '$9.99',
    period: '/week',
    popular: false,
    features: [
      'Unlimited swipes',
      '3 Super Likes/day',
      'See who likes you',
      'Read receipts',
    ],
  },
  {
    id: 'monthly',
    name: 'Monthly',
    price: '$29.99',
    period: '/month',
    popular: true,
    features: [
      'Everything in Weekly',
      'Priority in matches',
      'Unlimited rewinds',
      '5 Super Likes/day',
      '1 Boost/month',
    ],
  },
  {
    id: 'yearly',
    name: 'Yearly',
    price: '$99.99',
    period: '/year',
    popular: false,
    features: [
      'Everything in Monthly',
      'Best value - save 67%',
      'Unlimited boosts',
      'Gold badge',
      'Advanced filters',
    ],
  },
];

export default function SubscriptionScreen() {
  const [selectedPlan, setSelectedPlan] = useState('monthly');

  const handleSubscribe = () => {
    const plan = SUBSCRIPTION_PLANS.find(p => p.id === selectedPlan);
    Alert.alert(
      'Subscribe',
      `Subscribe to ${plan?.name} for ${plan?.price}${plan?.period}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Subscribe', 
          onPress: () => Alert.alert('Success', 'You are now a Premium member!')
        },
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-200">
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={24} color="#333" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-gray-800">Premium</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Hero Section */}
        <View className="items-center py-8 px-4 bg-gradient-to-b from-[#F59245] to-orange-100">
          <View className="w-20 h-20 bg-white rounded-full items-center justify-center mb-4">
            <Ionicons name="diamond" size={40} color="#F59245" />
          </View>
          <Text className="text-2xl font-bold text-white mb-2">Go Premium</Text>
          <Text className="text-white/80 text-center">
            Unlock all features and get more matches!
          </Text>
        </View>

        {/* Current Plan Badge */}
        <View className="mx-4 -mt-4 bg-white rounded-xl shadow-lg p-4 flex-row items-center justify-between">
          <View>
            <Text className="text-sm text-gray-500">Current Plan</Text>
            <Text className="font-semibold text-gray-800">Free</Text>
          </View>
          <TouchableOpacity 
            className="bg-[#F59245] px-4 py-2 rounded-full"
            onPress={() => Alert.alert('Restore', 'No previous purchase to restore.')}
          >
            <Text className="text-white font-medium">Restore</Text>
          </TouchableOpacity>
        </View>

        {/* Plans */}
        <View className="p-4">
          <Text className="text-lg font-bold text-gray-800 mb-4">Choose Your Plan</Text>
          
          {SUBSCRIPTION_PLANS.map((plan) => (
            <TouchableOpacity
              key={plan.id}
              className={`rounded-xl p-4 mb-3 border-2 ${
                selectedPlan === plan.id 
                  ? 'border-[#F59245] bg-orange-50' 
                  : 'border-gray-200 bg-white'
              }`}
              onPress={() => setSelectedPlan(plan.id)}
            >
              {plan.popular && (
                <View className="absolute -top-3 left-4 bg-[#F59245] px-3 py-0.5 rounded-full">
                  <Text className="text-xs text-white font-medium">Most Popular</Text>
                </View>
              )}
              
              <View className="flex-row justify-between items-center mb-3">
                <View>
                  <Text className="text-lg font-bold text-gray-800">{plan.name}</Text>
                  <Text className="text-gray-500">
                    {plan.id === 'yearly' ? 'Billed annually' : `Billed ${plan.id}ly`}
                  </Text>
                </View>
                <View className="flex-row items-baseline">
                  <Text className="text-2xl font-bold text-[#F59245]">{plan.price}</Text>
                  <Text className="text-gray-500">{plan.period}</Text>
                </View>
              </View>
              
              {plan.features.map((feature, index) => (
                <View key={index} className="flex-row items-center mb-1">
                  <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                  <Text className="ml-2 text-gray-600 text-sm">{feature}</Text>
                </View>
              ))}
              
              {selectedPlan === plan.id && (
                <View className="mt-3 flex-row items-center justify-center">
                  <Ionicons name="checkmark-circle" size={20} color="#F59245" />
                  <Text className="ml-2 text-[#F59245] font-medium">Selected</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Subscribe Button */}
        <View className="p-4 pb-8">
          <TouchableOpacity
            className="bg-[#F59245] py-4 rounded-xl items-center"
            onPress={handleSubscribe}
          >
            <Text className="text-white font-bold text-lg">
              Subscribe Now
            </Text>
          </TouchableOpacity>
          
          <Text className="text-center text-gray-400 text-xs mt-3">
            Cancel anytime. Subscription automatically renews unless cancelled.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}