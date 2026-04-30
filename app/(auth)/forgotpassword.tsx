import React, { useState } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

 
import { Button } from "@/components/ui/button";
import Input from "@/components/ui/input";

import Logo from "@/assets/images/logo-orange.png";
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from "expo-router";

export default function ForgotPasswordScreen() {
    const [email, setEmail] = useState("");

    const [error, setError] = useState("");

    const [loading, setLoading] = useState(false);

    const [sent, setSent] = useState(false);

    const isValid = email.trim().length > 0;

    const handleSendOTP = async () => {
        if (!isValid) return;
        
        setLoading(true);
        
        // Simulate API call - replace with actual backend call
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        setLoading(false);
        setSent(true);
        
        // Navigate to OTP screen with email param
        router.push(`/(auth)/otp?email=${encodeURIComponent(email)}`);
    };

    return (
        <SafeAreaView className="flex-1 bg-white">
            <View className="flex-1 justify-start px-8">
                <View className="justify-center">
                    <View className='flex-row gap-2 items-center my-2 mb-6'>
                        <Pressable onPress={() => {router.push("/(auth)/signin")}}>
                            <MaterialIcons name="arrow-back-ios-new" size={30} color="#F59245" className='font-black' />
                        </Pressable>

                        <View>
                            <Text className="text-[#F59245] text-[32px] font-bold text-center">
                                Forgot Password
                            </Text>
                        </View>
                    </View>

                    <View className="h-[200px] w-[200px] mb-10 self-center">
                        <Image
                            source={Logo}
                            className="h-full w-full"
                            resizeMode={"contain"}
                        />
                    </View>
                </View>

                <View>
                    <Text className="text-gray-700 text-lg mb-6 font-bold">
                        Enter your email address and we'll send you an OTP to reset your password.
                    </Text>
                </View>

                <View className="mb-5">
                    <Input
                        label="Email"
                        value={email}
                        onChangeText={(text) => {
                            setEmail(text);
                            setError("");
                        }}
                        placeholder="furever@gmail.com"
                        error={error}
                    >

                    </Input>
                </View>

                <View className="my-4">
                    <Button
                        icon={<MaterialCommunityIcons name="email-send" size={16} color="white" />}
                        label={loading ? "" : "Send OTP"}
                        loading={loading}
                        disabled={!isValid}
                        onPress={handleSendOTP}
                    />
                </View>
            </View>
        </SafeAreaView>
    );
};
