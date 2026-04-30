import { Image, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";

import Logo from '@/assets/images/logo-white.png';
import { router } from 'expo-router';



export default function WelcomeScreen() {
    return (
        <SafeAreaView className="flex-1 bg-[#F59245]">
            <View className='flex-1 justify-center px-8'>
                <View className="flex-1 justify-center">
                    <View className="h-[200px] w-[200px] mb-10 self-center">
                        <Image source={Logo} className="h-full w-full" resizeMode={'contain'} />
                    </View>
                    <View className="flex-col">
                        <View>
                            <Text className='text-[#FFFFFF] text-5xl font-extrabold'>FurEver</Text>
                        </View>
                        <View>
                            <Text className='text-[#FFFFFF] text-xl mb-8'>"Find your pets' perfect match"</Text>
                        </View>
                    </View>
                    <View className="flex-row flex-wrap gap-2 mt-2">
                        {['♦ Introvert Friendly', '♦ Dog Lover', '♦ Cat Lover', '♦ Active Lifestyle', '♦ Homebody', '♦ Family Oriented', '♦ Senior Pets', '♦ Puppy Energy'].map((trait) => (
                            <View key={trait} className="px-3 py-1 bg-[#FFFFFF]/80 rounded-full">
                                <Text className='text-[#F59245] text-sm'>{trait}</Text>
                            </View>
                        ))}
                    </View>
                </View>
                <View className="gap-4" />
                    <Pressable className='bg-[#FFFFFF] py-3 mx-4 rounded-full mb-3' onPress={() => router.push('/(auth)/signup')}>
                        <Text className='text-[#F59245] text-lg font-bold text-center py-2'>Get Started</Text>
                    </Pressable>

                    <Pressable className='py-3 mx-4 rounded-full mb-3' onPress={() => router.push('/(auth)/signin')}>
                        <Text className='text-white text-lg font-bold text-center py-2'>Already have an account?{' '}<Text className='underline text-gray-200'>Sign In</Text></Text>
                    </Pressable>
            </View>
        </SafeAreaView>
    );
}