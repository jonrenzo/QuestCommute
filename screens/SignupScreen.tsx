import { View, Text, Image, Pressable, TextInput, Alert, ImageBackground } from "react-native";
import React, { useState } from "react";
import { Ionicons } from '@expo/vector-icons';

import { signUpWithEmail, signInWithGoogle } from "../services/auth";

export default function SignupScreen({ navigation }) {
    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const [isUsernameFocused, setIsUsernameFocused] = useState(false);
    const [isEmailFocused, setIsEmailFocused] = useState(false);
    const [isPasswordFocused, setIsPasswordFocused] = useState(false);

    const focusedInputClasses = "border-2 border-orange-500 shadow-lg shadow-orange-300";
    const baseInputClasses = "border border-gray-300";

    // --- Validation Helper Functions ---
    const validateEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const validatePassword = (password) => {
        // At least 8 characters
        return password.length >= 8;
    };

    const validateUsername = (username) => {
        // At least 3 characters, alphanumeric and underscores only
        const usernameRegex = /^[a-zA-Z0-9_]{3,}$/;
        return usernameRegex.test(username);
    };

    // --- Handler for Email/Password Signup ---
    const handleEmailSignup = async () => {
        // Validate all fields
        if (!username || !email || !password) {
            Alert.alert("Missing Fields", "Please fill in all fields.");
            return;
        }

        if (!validateUsername(username)) {
            Alert.alert(
                "Invalid Username",
                "Username must be at least 3 characters and contain only letters, numbers, and underscores."
            );
            return;
        }

        if (!validateEmail(email)) {
            Alert.alert("Invalid Email", "Please enter a valid email address.");
            return;
        }

        if (!validatePassword(password)) {
            Alert.alert(
                "Weak Password",
                "Password must be at least 8 characters long."
            );
            return;
        }

        setIsLoading(true);
        try {
            const data = await signUpWithEmail(email, password, username);

            if (data.user) {
                // Check if email confirmation is required
                if (data.user.identities && data.user.identities.length === 0) {
                    Alert.alert(
                        "Check Your Email",
                        "We've sent you a confirmation email. Please verify your email address before logging in.",
                        [{ text: "OK", onPress: () => navigation.navigate('Login') }]
                    );
                } else {
                    // User created successfully and auto-logged in
                    console.log("User signed up:", data.user.id);
                    Alert.alert(
                        "Success!",
                        "Your account has been created successfully.",
                        [{ text: "OK", onPress: () => navigation.navigate('Loading') }]
                    );
                }
            }
        } catch (error) {
            console.error("Signup error:", error);

            // Handle specific error messages
            let errorMessage = error.message || "An unknown error occurred during signup.";

            if (errorMessage.includes("already registered")) {
                errorMessage = "This email is already registered. Please log in instead.";
            } else if (errorMessage.includes("invalid email")) {
                errorMessage = "Please enter a valid email address.";
            } else if (errorMessage.includes("password")) {
                errorMessage = "Password must be at least 8 characters.";
            }

            Alert.alert("Signup Error", errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    // --- Handler for Google OAuth Signup ---
    const handleGoogleSignup = async () => {
        setIsLoading(true);
        try {
            await signInWithGoogle();
            console.log("Google sign-up flow started.");
            // The auth state listener will handle navigation after successful OAuth
        } catch (error) {
            Alert.alert(
                "Google Signup Error",
                error.message || "Could not start Google sign-up flow."
            );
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
                        Begin Your Adventure
                    </Text>
                    <Text className="text-sm text-gray-600 text-center mb-5 font-poppinsLight">
                        Create your account and start exploring destinations with points and rewards.
                    </Text>

                    <View className="w-full">
                        {/* Username Input */}
                        <Text className="text-sm font-poppinsSemiBold mb-1 text-gray-700">Username</Text>
                        <TextInput
                            className={`bg-white px-4 py-3 font-poppinsRegular rounded-full mb-2 text-base ${isUsernameFocused ? focusedInputClasses : baseInputClasses}`}
                            value={username}
                            onChangeText={setUsername}
                            placeholder="username"
                            autoCapitalize="none"
                            onFocus={() => setIsUsernameFocused(true)}
                            onBlur={() => setIsUsernameFocused(false)}
                        />

                        {/* Email Input */}
                        <Text className="text-sm font-poppinsSemiBold mb-1 text-gray-700">Email</Text>
                        <TextInput
                            className={`bg-white px-4 py-3 font-poppinsRegular rounded-full mb-2 text-base ${isEmailFocused ? focusedInputClasses : baseInputClasses}`}
                            value={email}
                            onChangeText={setEmail}
                            placeholder="email@example.com"
                            keyboardType="email-address"
                            autoCapitalize="none"
                            onFocus={() => setIsEmailFocused(true)}
                            onBlur={() => setIsEmailFocused(false)}
                        />

                        {/* Password Input */}
                        <Text className="text-sm font-poppinsSemiBold mb-1 text-gray-700">Password</Text>
                        <View className="relative w-full">
                            <TextInput
                                className={`bg-white px-4 py-3 font-poppinsRegular rounded-full text-base pr-12 ${isPasswordFocused ? focusedInputClasses : baseInputClasses}`}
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

                        {/* Password Requirements */}
                        <Text className="text-xs text-gray-500 mt-1 font-poppinsLight">
                            Must be at least 8 characters
                        </Text>
                    </View>

                    {/* --- Create Account Button --- */}
                    <Pressable
                        className={`py-4 w-full rounded-full mt-4 mb-5 shadow-sm ${isLoading ? 'bg-gray-400' : 'bg-button_color'}`}
                        onPress={handleEmailSignup}
                        disabled={isLoading}
                    >
                        <Text className="text-white text-lg font-poppinsBold text-center">
                            {isLoading ? 'Creating Account...' : 'Create Account'}
                        </Text>
                    </Pressable>

                    {/* 'or' Separator */}
                    <Text className="text-gray-500 text-sm mb-5">or</Text>

                    {/* --- Google Signup Button --- */}
                    <Pressable
                        className="bg-white border border-gray-300 py-3 w-full rounded-xl flex-row justify-center items-center"
                        onPress={handleGoogleSignup}
                        disabled={isLoading}
                    >
                        <Image source={require('../assets/google.png')} className='h-6 w-6 mr-2'/>
                        <Text className="text-gray-700 text-lg font-poppinsBold">
                            Google
                        </Text>
                    </Pressable>

                    {/* Log In Link */}
                    <View className="flex-row mt-4">
                        <Text className="text-gray-700 text-sm font-poppinsLight">
                            Already have an account?
                        </Text>
                        <Pressable onPress={() => navigation.navigate('Login')}>
                            <Text className="text-blue-600 text-sm font-poppinsBold ml-1">
                                Log in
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
