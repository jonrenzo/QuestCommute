import {View, Text, Image, Pressable, TextInput, Alert, ImageBackground} from "react-native";
import React, { useState } from "react";
import { Ionicons } from '@expo/vector-icons';

import { signInWithEmail, signInWithGoogle} from "../services/auth";
import {supabase} from "../lib/supabase";

export default function LoginScreen({ navigation }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const [isEmailFocused, setIsEmailFocused] = useState(false);
    const [isPasswordFocused, setIsPasswordFocused] = useState(false);

    const focusedInputClasses =
        "border-2 border-orange-500 shadow-lg shadow-orange-300";

    const baseInputClasses =
        "border-2 border-transparent shadow-none";


    const handleEmailLogin = async () => {
        if (!email || !password) {
            Alert.alert("Missing Fields", "Please enter email/username and password.");
            return;
        }

        setIsLoading(true);

        try {
            let loginEmail = email;

            // --- If input is NOT an email → treat as username ---
            if (!email.includes("@")) {
                const { data, error } = await supabase
                    .from("profiles")
                    .select("email")
                    .eq("username", email)
                    .single();

                if (error || !data) {
                    throw new Error("Username not found.");
                }

                loginEmail = data.email;
            }

            // Now perform normal email login
            const { user, error } = await signInWithEmail(loginEmail, password);

            if (error) throw error;

            if (user) {
                console.log("Logged in:", user.id);
                navigation.navigate("Loading");
            }

        } catch (error) {
            Alert.alert("Login Error", error.message || "Incorrect credentials.");
        } finally {
            setIsLoading(false);
        }
    };

    // --- Handler for Google OAuth Login ---
    const handleGoogleLogin = async () => {
        setIsLoading(true);
        try {
            await signInWithGoogle();

            console.log("Google sign-in flow started.");

        } catch (error) {
            Alert.alert("Google Login Error", error.message || "Could not start Google sign-in flow.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <ImageBackground
            source={require('../assets/texture.png')}
            className="flex-1"
            style={{ backgroundColor: '#F5F1DC' }}
            imageStyle={{ opacity: 0.09 }}
            resizeMode="repeat"
        >
            <View className="h-full w-full">
                {/* Main content container (flex: 1) */}
                <View className="flex-[1] px-8 pt-20 items-center">
                    <Image
                        source={require('../assets/logo.png')}
                        className="w-60 h-28 pb-5"
                        resizeMode="contain"
                    />
                    <Text className="text-xl font-poppinsBold mb-2">
                        Return to Your Adventure
                    </Text>
                    <Text className="text-sm text-gray-600 text-center mb-10 font-poppinsLight">
                        Return to your character, your quests, and your{"\n"}
                        ongoing adventures.
                    </Text>

                    <View className="w-full">
                        {/* Email Input */}
                        <Text className="text-sm font-poppinsSemiBold mb-1 text-gray-700">Email or Username</Text>
                        <TextInput
                            className={`bg-white px-4 py-3 font-poppinsRegular rounded-full text-base pr-12
                                        ${isEmailFocused ? focusedInputClasses : baseInputClasses}`}
                            value={email}
                            onChangeText={setEmail}
                            placeholder="username"
                            autoCapitalize="none"
                            onFocus={() => setIsEmailFocused(true)}
                            onBlur={() => setIsEmailFocused(false)}
                        />

                        {/* Password Input */}
                        <Text className="text-sm font-poppinsSemiBold mb-1 text-gray-700">Password</Text>
                        <View className="relative w-full">
                            <TextInput
                                className={`bg-white px-4 py-3 font-poppinsRegular rounded-full text-base pr-12
                                            ${isPasswordFocused ? focusedInputClasses : baseInputClasses}`}
                                value={password}
                                onChangeText={setPassword}
                                placeholder="password"
                                secureTextEntry={!showPassword}
                                onFocus={() => setIsPasswordFocused(true)}
                                onBlur={() => setIsPasswordFocused(false)}
                            />
                            <Pressable
                                className="absolute right-3 top-0 bottom-0 justify-center"
                                onPress={() => setShowPassword(!showPassword)}
                            >
                                <Ionicons
                                    name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                                    size={24}
                                    color="#A0AEC0"
                                />
                            </Pressable>
                        </View>

                        {/* Forgot Password Link */}
                        <Pressable className="self-end mt-2">
                            <Text className="text-sm text-gray-500 font-poppinsLight">
                                Forgot Password?
                            </Text>
                        </Pressable>
                    </View>

                    {/* --- Login Button --- */}
                    <Pressable
                        className="bg-button_color py-4 w-full rounded-full mt-8 mb-5 shadow-sm"
                        onPress={handleEmailLogin}
                        disabled={isLoading}
                    >
                        <Text className="text-white text-lg font-poppinsBold text-center">
                            Log in
                        </Text>
                    </Pressable>

                    {/* 'or' Separator */}
                    <Text className="text-gray-500 text-sm mb-5">or</Text>

                    {/* --- Google Login Button --- */}
                    <Pressable
                        className="bg-white border border-gray-300 py-3 w-full rounded-xl flex-row justify-center items-center"
                        onPress={(handleGoogleLogin)}
                        disabled={isLoading}
                    >
                        {/* Placeholder for Google Logo - You can replace this with a proper image/icon */}
                        <Image source={require('../assets/google.png')} className='h-6 w-6 mr-2'/>
                        <Text className="text-gray-700 text-lg font-poppinsBold">
                            Google
                        </Text>
                    </Pressable>

                    {/* Sign Up Link */}
                    <View className="flex-row mt-4">
                        <Text className="text-gray-700 text-sm font-poppinsLight">
                            Don't have an account?
                        </Text>
                        <Pressable onPress={() => navigation.navigate('Signup')}>
                            <Text className="text-blue-600 text-sm font-poppinsBold ml-1">
                                Sign up
                            </Text>
                        </Pressable>
                    </View>

                </View>

                {/* Bottom section with buildings - mirrors your SplashScreen */}
                <View className="flex-[0.2] relative">
                    <Image
                        source={require('../assets/buildings.png')}
                        className="w-full h-full"
                        resizeMode="cover"
                    />
                </View>
            </View>
        </ImageBackground>
    );
}
