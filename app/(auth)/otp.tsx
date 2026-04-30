import { Button } from '@/components/ui/button';
import InputOTP from '@/components/ui/input-otp';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function OTPScreen() {
    const [otp, setOtp] = useState('');
    const [isValid, setIsValid] = useState(false);

    useEffect(() => {
        setIsValid(otp.length === 6);
    }, [otp]);

    const handleSubmit = () => {
        if (otp.length === 6) {
            router.replace('/(auth)/resetpassword');
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-[#FFFFFF]">
            <View className="flex-1 justify-start px-8">
                <View className="flex-1 justify-center">
                    <Pressable onPress={() => router.push('/(auth)/forgotpassword')}>
                        <MaterialCommunityIcons name="arrow-back-ios-new" size={30} color="#F59245" className="font-black" />
                    </Pressable>

                    <View className="my-8">
                        <View className="flex-row items-center gap-2 mb-6">
                            <MaterialCommunityIcons name="shield-refresh" size={16} color="white" />
                            <Text className="text-[#F59245] text-[32px] font-bold text-center">
                                Enter OTP
                            </Text>
                        </View>

                        <Text className="text-gray-700 text-lg mb-6 font-bold">
                            Enter the 6-digit code sent to your email
                        </Text>

                        <InputOTP
                            onChange={setOtp}
                            value={otp}
                            length={6}
                        />

                        <View className="mt-6">
                            <Button
                                icon={<MaterialCommunityIcons name="checkmark-circle" size={16} color="white" />}
                                label="Submit OTP"
                                loading={false}
                                disabled={!isValid}
                                onPress={handleSubmit}
                            />
                        </View>
                    </View>
                </View>
            </View>
        </SafeAreaView>
    );
}