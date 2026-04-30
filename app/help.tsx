import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const FAQS = [
  {
    id: '1',
    question: 'How does matching work?',
    answer: 'When you and another user both "Like" each other, it\'s a match! You can then start chatting with your new match.',
  },
  {
    id: '2',
    question: 'How do I Super Like?',
    answer: 'Swipe up on a profile to send a Super Like. This shows the other person you\'re really interested!',
  },
  {
    id: '3',
    question: 'Can I change my pet\'s information?',
    answer: 'Yes! Go to Profile > My Pets and select a pet to edit its details.',
  },
  {
    id: '4',
    question: 'How do I upgrade to Premium?',
    answer: 'Go to Profile > Premium to see subscription options and upgrade your account.',
  },
  {
    id: '5',
    question: 'How do credits work?',
    answer: 'Credits can be used for Super Likes, Boosts, and Virtual Gifts. Buy them in Profile > Credits.',
  },
  {
    id: '6',
    question: 'Is my data secure?',
    answer: 'Yes, we take data privacy seriously. Your information is encrypted and never shared with third parties.',
  },
  {
    id: '7',
    question: 'How do I delete my account?',
    answer: 'Go to Profile > Account > Delete Account. Note that this action is irreversible.',
  },
  {
    id: '8',
    question: 'Why can\'t I see who liked me?',
    answer: 'Free users see blurred profiles in "Who Likes You". Upgrade to Premium to see full profiles.',
  },
];

export default function HelpScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFaq, setExpandedFaq] = useState<string | null>(null);
  const [showContactModal, setShowContactModal] = useState(false);
  const [contactMessage, setContactMessage] = useState('');

  const filteredFaqs = FAQS.filter(faq =>
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmitContact = () => {
    if (contactMessage.trim()) {
      alert('Message sent! We\'ll get back to you soon.');
      setContactMessage('');
      setShowContactModal(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-200">
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-gray-800">Help Center</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Search */}
        <View className="p-4">
          <View className="flex-row items-center bg-gray-100 rounded-full px-4 py-3">
            <Ionicons name="search" size={20} color="#999" />
            <TextInput
              className="flex-1 ml-3 text-gray-700"
              placeholder="Search help articles..."
              placeholderTextColor="#999"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* Quick Actions */}
        <View className="px-4 pb-4">
          <Text className="text-sm font-medium text-gray-500 mb-3">QUICK HELP</Text>
          <View className="flex-row flex-wrap gap-2">
            <TouchableOpacity 
              className="bg-gray-100 px-4 py-2 rounded-full"
              onPress={() => setSearchQuery('matching')}
            >
              <Text className="text-gray-700">Matching</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              className="bg-gray-100 px-4 py-2 rounded-full"
              onPress={() => setSearchQuery('premium')}
            >
              <Text className="text-gray-700">Premium</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              className="bg-gray-100 px-4 py-2 rounded-full"
              onPress={() => setSearchQuery('account')}
            >
              <Text className="text-gray-700">Account</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              className="bg-gray-100 px-4 py-2 rounded-full"
              onPress={() => setSearchQuery('pets')}
            >
              <Text className="text-gray-700">Pets</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* FAQs */}
        <View className="px-4 pb-8">
          <Text className="text-sm font-medium text-gray-500 mb-3">FREQUENTLY ASKED QUESTIONS</Text>
          
          {filteredFaqs.map((faq) => (
            <TouchableOpacity
              key={faq.id}
              className="bg-gray-50 rounded-xl mb-2 overflow-hidden"
              onPress={() => setExpandedFaq(expandedFaq === faq.id ? null : faq.id)}
            >
              <View className="flex-row items-center justify-between p-4">
                <Text className="flex-1 font-medium text-gray-800 pr-4">{faq.question}</Text>
                <Ionicons 
                  name={expandedFaq === faq.id ? 'chevron-up' : 'chevron-down'} 
                  size={20} 
                  color="#666" 
                />
              </View>
              {expandedFaq === faq.id && (
                <View className="px-4 pb-4">
                  <Text className="text-gray-600">{faq.answer}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}

          {filteredFaqs.length === 0 && (
            <View className="items-center py-8">
              <Ionicons name="search" size={48} color="#ddd" />
              <Text className="mt-2 text-gray-500">No results found</Text>
            </View>
          )}
        </View>

        {/* Contact Support */}
        <View className="p-4 border-t border-gray-200">
          <TouchableOpacity 
            className="bg-[#F59245] rounded-xl p-4 flex-row items-center justify-center"
            onPress={() => setShowContactModal(true)}
          >
            <Ionicons name="chatbubbles" size={20} color="white" />
            <Text className="ml-2 text-white font-semibold">Contact Support</Text>
          </TouchableOpacity>
        </View>

        {/* App Info */}
        <View className="p-4 items-center">
          <Text className="text-gray-400 text-sm">Pet Match v1.0.0</Text>
          <Text className="text-gray-400 text-xs mt-1">Made with love for pets 🐾</Text>
        </View>
      </ScrollView>

      {/* Contact Modal */}
      <Modal
        visible={showContactModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowContactModal(false)}
      >
        <View className="flex-1 bg-white">
          <SafeAreaView className="flex-1">
            <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-200">
              <TouchableOpacity onPress={() => setShowContactModal(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
              <Text className="text-lg font-bold text-gray-800">Contact Support</Text>
              <View style={{ width: 40 }} />
            </View>

            <View className="flex-1 p-4">
              <Text className="text-gray-600 mb-4">
                Describe your issue and we'll get back to you within 24 hours.
              </Text>

              <TextInput
                className="bg-gray-100 rounded-lg p-4 text-gray-800 h-40 text-top"
                placeholder="Describe your issue..."
                placeholderTextColor="#999"
                value={contactMessage}
                onChangeText={setContactMessage}
                multiline
                numberOfLines={6}
                textAlignVertical="top"
              />

              <TouchableOpacity
                className="bg-[#F59245] py-4 rounded-xl items-center mt-4"
                onPress={handleSubmitContact}
              >
                <Text className="text-white font-semibold">Send Message</Text>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}