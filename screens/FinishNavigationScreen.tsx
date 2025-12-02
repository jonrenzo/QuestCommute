import React, { useEffect, useRef, useState } from 'react';
import {View, Text, TouchableOpacity, ScrollView, ImageBackground, Image, Alert} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ConfettiCannon from 'react-native-confetti-cannon';
import * as MediaLibrary from 'expo-media-library';
import { captureRef } from 'react-native-view-shot';

export default function FinishNavigationScreen({ route, navigation }) {
    const confettiRef = useRef(null);
    const viewRef = useRef(null);
    const [isSaving, setIsSaving] = useState(false);

    // Get data from previous screen (RoutePreviewScreen)
    const {
        eta = "16 min",
        distance = "6.5 km",
        selectedMode = "Motor",
        completedQuests = 3,
        totalQuests = 3,
        pointsEarned = 220,
        experience = "Bronze"
    } = route?.params || {};

    useEffect(() => {
        // Trigger confetti on mount
        if (confettiRef.current) {
            confettiRef.current.start();
        }
    }, []);

    const saveToGallery = async () => {
        try {
            setIsSaving(true);

            // Request permission
            const { status } = await MediaLibrary.requestPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission Denied', 'We need permission to save to your gallery');
                setIsSaving(false);
                return;
            }

            // Capture the screen
            const uri = await captureRef(viewRef, {
                format: 'png',
                quality: 1,
            });

            // Save to gallery
            await MediaLibrary.createAssetAsync(uri);

            Alert.alert('Success!', 'Image saved to your gallery');
        } catch (error) {
            console.error('Error saving image:', error);
            Alert.alert('Error', 'Failed to save image');
        } finally {
            setIsSaving(false);
        }
    };

    const stats = [
        {
            icon: "time-outline",
            label: "Estimated Time of Arrival",
            value: `${eta} (${distance})`,
            color: "#2563eb"
        },
        {
            icon: "car-outline",
            label: "Travel Mode",
            value: selectedMode,
            color: "#2563eb"
        },
        {
            icon: "checkmark-done-outline",
            label: "Quests Complete",
            value: `${completedQuests} out of ${totalQuests}`,
            color: "#2563eb"
        },
        {
            icon: "gift-outline",
            label: "Reward",
            value: `${pointsEarned} points`,
            color: "#2563eb"
        },
        {
            icon: "shield-checkmark-outline",
            label: "Experience",
            value: experience,
            color: "#2563eb"
        }
    ];

    return (
        <ImageBackground
            source={require('../assets/texture.png')}
            className="flex-1"
            style={{ backgroundColor: '#F5F1DC' }}
            imageStyle={{ opacity: 0.09 }}
            resizeMode="repeat"
        >
            {/* Capturable Content */}
            <View ref={viewRef} collapsable={false} className="flex-1" style={{ backgroundColor: '#F5F1DC' }}>
                {/* Texture overlay for captured image */}
                <Image
                    source={require('../assets/texture.png')}
                    style={{
                        position: 'absolute',
                        width: '100%',
                        height: '100%',
                        opacity: 0.09
                    }}
                    resizeMode="repeat"
                />

                <View className="absolute top-5 left-0 right-0 items-center z-10">
                    <Image
                        source={require("../assets/logo.png")}
                        style={{ width: 120, height: 120 }}
                        resizeMode="contain"
                    />
                </View>

                <View className="flex-1 items-center justify-center px-6">
                    <ConfettiCannon
                        ref={confettiRef}
                        count={200}
                        origin={{x: -10, y: 0}}
                        fadeOut={true}
                        autoStart={false}
                    />

                    <View className="bg-white rounded-3xl w-full p-6" style={{ maxHeight: '80%' }}>
                        {/* Header */}
                        <View className="items-center mb-4">
                            <Text className="text-2xl font-poppinsBold text-blue-700 text-center mb-1">
                                Congratulations for your
                            </Text>
                            <Text className="text-2xl font-poppinsBold text-orange-500 text-center">
                                adventure today!
                            </Text>
                            <Text className="text-gray-600 text-center mt-2 text-sm font-poppinsRegular">
                                From the ride to the quests, you powered through every challenge today.
                            </Text>
                        </View>

                        {/* Stats List - ScrollView */}
                        <ScrollView
                            className="mb-4"
                            showsVerticalScrollIndicator={false}
                            style={{ flexGrow: 0 }}
                        >
                            {stats.map((stat, index) => (
                                <View
                                    key={index}
                                    className="flex-row items-center mb-3 bg-gray-50 rounded-2xl p-3"
                                >
                                    <View
                                        className="rounded-full p-2.5 mr-3"
                                        style={{ backgroundColor: stat.color }}
                                    >
                                        <Ionicons name={stat.icon} size={20} color="#fff" />
                                    </View>
                                    <View className="flex-1">
                                        <Text className="text-blue-700 font-poppinsBold text-sm mb-0.5">
                                            {stat.label}
                                        </Text>
                                        <Text className="text-gray-700 text-xs font-poppinsRegular">
                                            {stat.value}
                                        </Text>

                                        {/* Progress bar for Experience */}
                                        {stat.label === "Experience" && (
                                            <View className="mt-1.5 bg-gray-200 rounded-full h-1.5 overflow-hidden">
                                                <View
                                                    className="bg-blue-700 h-full rounded-full"
                                                    style={{ width: '30%' }}
                                                />
                                            </View>
                                        )}
                                    </View>
                                </View>
                            ))}
                        </ScrollView>

                        {/* Buttons Row */}
                        <View className="flex-row gap-3">
                            {/* Save to Gallery Button */}
                            <TouchableOpacity
                                className="flex-1 bg-blue-700 py-3 rounded-full items-center flex-row justify-center"
                                onPress={saveToGallery}
                                disabled={isSaving}
                                style={{ opacity: isSaving ? 0.5 : 1 }}
                            >
                                <Ionicons
                                    name={isSaving ? "hourglass-outline" : "download-outline"}
                                    size={18}
                                    color="#fff"
                                />
                                <Text className="text-white font-poppinsBold text-sm ml-2">
                                    {isSaving ? 'Saving...' : 'Save'}
                                </Text>
                            </TouchableOpacity>

                            {/* Home Button */}
                            <TouchableOpacity
                                className="flex-1 bg-white border-2 border-blue-700 py-3 rounded-full items-center"
                                onPress={() => navigation.navigate("Home")}
                            >
                                <Text className="text-blue-700 font-poppinsBold text-sm">Home</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View className="absolute bottom-0 left-0 right-0 items-center">
                        <Image
                            source={require("../assets/buildings.png")}
                            className="absolute bottom-0 left-0 right-0"
                            style={{ width: '100%', height: 120 }}
                            resizeMode="cover"
                        />
                    </View>
                </View>
            </View>
        </ImageBackground>
    );
}
