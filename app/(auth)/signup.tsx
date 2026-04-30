import Entypo from '@expo/vector-icons/Entypo';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import SimpleLineIcons from "@expo/vector-icons/SimpleLineIcons";
import React, { useState } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/ui/button";
import Input from "@/components/ui/input";
import { useAuthStore } from "@/store/auth.store";

import Logo from "@/assets/images/logo-orange.png";
import { router } from 'expo-router';

export default function SignupScreen() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [confirmPasswordError, setConfirmPasswordError] = useState("");

    const { signUpWithEmail, loading } = useAuthStore();

    const isValid =
        email.trim().length > 0 &&
        password.trim().length >= 6 &&
        confirmPassword.trim().length >= 6 &&
        password === confirmPassword;

const handleSignUp = async () => {
  // Validate passwords match before submitting
  if (password !== confirmPassword) {
    setConfirmPasswordError("Passwords don't match");
    return;
  }

  setPasswordError("");
  setConfirmPasswordError("");
  const { error: authError } = await signUpWithEmail(email, password);

  if (authError) {
    setPasswordError(authError.message);
  } else {
    // Navigate directly to sign in - user needs to verify email first
    router.replace("/(auth)/signin");
  }
};

    return (
        <SafeAreaView className="flex-1 bg-[#FFFFFF]">
            <View className="flex-1 justify-start px-8">
                <View className="justify-center">
                    <View className='flex-row gap-2 items-center my-2 mb-6'>
                        <Pressable onPress={() => router.push("/welcome")}>
                            <MaterialIcons name="arrow-back-ios-new" size={30} color="#F59245" className='font-black' />
                        </Pressable>

                        <View>
                            <Text className="text-[#F59245] text-[32px] font-bold text-center">
                                Create an account
                            </Text>
                        </View>
                    </View>

                    <View className="h-[200px] w-[200px] mb-10 self-center">
                        <Image source={Logo} className="h-full w-full" resizeMode={"contain"} />
                    </View>
                </View>

                {/* Continue with Google */}
                <View className="mb-4">
                    <Button
                        icon={<SimpleLineIcons name="social-google" size={16} color="white" />}
                        label="Continue with Google"
                        variant="secondary"
                        onPress={() => {
                            Alert.alert("Coming Soon", "Google sign-in will be available soon!");
                        }}
                    />
                </View>

                <View className="relative">
                    <View className="border-b border-[#F59245] my-4" />
                    <Text className="text-center text-gray-500 mb-4 absolute bg-white top-1 left-[45%] px-4">or</Text>
                </View>

                {/* Email Input */}
                <View className="mb-5">
                    <Input
                        label="Email"
                        value={email}
                        onChangeText={setEmail}
                        placeholder="furever@gmail.com"
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />
                </View>

                {/* Password Input */}
                <View className="mb-5">
                    <Input
                        label="Password"
                        value={password}
                        onChangeText={(text) => {
                            setPassword(text);
                            if (confirmPassword && text !== confirmPassword) {
                                setConfirmPasswordError("Passwords don't match");
                            } else {
                                setConfirmPasswordError("");
                            }
                        }}
                        placeholder="Min 6 characters"
                        secureTextEntry
                        error={passwordError}
                    />
                </View>

                {/* Confirm Password Input */}
                <View className="mb-5">
                    <Input
                        label="Confirm Password"
                        value={confirmPassword}
                        onChangeText={(text) => {
                            setConfirmPassword(text);
                            if (password && text !== password) {
                                setConfirmPasswordError("Passwords don't match");
                            } else {
                                setConfirmPasswordError("");
                            }
                        }}
                        placeholder="Confirm password"
                        secureTextEntry
                        error={confirmPasswordError}
                    />
                </View>

                {/* Sign Up Button */}
                <View className="my-4">
                    <Button
                        icon={<Entypo name="login" size={16} color="white" />}
                        label={loading ? "" : "Sign Up"}
                        loading={loading}
                        disabled={!isValid || loading}
                        onPress={handleSignUp}
                    />
                </View>

                {/* Sign In Link */}
                <Text className="flex-1 mb-0 text-center">
                    Already have an account?{" "}
                    <Text
                        className="text-[#F59245] font-semibold"
                        onPress={() => router.push("/(auth)/signin")}
                    >
                        Sign In
                    </Text>
                </Text>
            </View>
        </SafeAreaView>
    );
}