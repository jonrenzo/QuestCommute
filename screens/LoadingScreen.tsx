import { View, Text, Image, ImageBackground } from "react-native";
import { useEffect, useState, useRef } from "react";
import { supabase } from "../lib/supabase";

export default function LoadingScreen({ navigation }) {
    const [progress, setProgress] = useState(0);
    const [currentQuote, setCurrentQuote] = useState(0);
    const hasNavigated = useRef(false);

    const quotes = [
        "The best way to predict the future is to create it.",
        "Go confidently in the direction of your dreams. Live the life you have imagined.",
        "Don't watch the clock; do what it does. Keep going.",
        "The only way to do great work is to love what you do.",
        "Believe you can and you're halfway there.",
        "It does not matter how slowly you go as long as you do not stop.",
        "Where there is a will, there is a way.",
        "The mind is everything. What you think you become.",
        "Happiness is not something readymade. It comes from your own actions.",
    ];

    useEffect(() => {
        let progressInterval;
        let quoteInterval;
        let isMounted = true;

        const load = async () => {
            try {
                // 1. Check user session
                const { data: { session } } = await supabase.auth.getSession();

                if (!isMounted) return;

                if (!session) {
                    // No session → send user to login
                    if (!hasNavigated.current) {
                        hasNavigated.current = true;
                        navigation.replace("Login");
                    }
                    return;
                }

                // 2. Start progress bar animation
                progressInterval = setInterval(() => {
                    setProgress(prev => {
                        const newProgress = prev + 2;
                        if (newProgress >= 100) {
                            clearInterval(progressInterval);
                            // Use setTimeout to defer navigation to next tick
                            if (!hasNavigated.current && isMounted) {
                                hasNavigated.current = true;
                                setTimeout(() => {
                                    navigation.replace("Character");
                                }, 100);
                            }
                            return 100;
                        }
                        return newProgress;
                    });
                }, 100);

                // 3. Start rotating quotes
                quoteInterval = setInterval(() => {
                    setCurrentQuote(prev => (prev + 1) % quotes.length);
                }, 5000);
            } catch (error) {
                console.error("Error in LoadingScreen:", error);
                if (!hasNavigated.current && isMounted) {
                    hasNavigated.current = true;
                    navigation.replace("Login");
                }
            }
        };

        load();

        return () => {
            isMounted = false;
            if (progressInterval) clearInterval(progressInterval);
            if (quoteInterval) clearInterval(quoteInterval);
        };
    }, [navigation]);

    return (
        <ImageBackground
            source={require('../assets/texture.png')}
            className="flex-1"
            style={{ backgroundColor: '#F5F1DC' }}
            imageStyle={{ opacity: 0.09 }}
            resizeMode="repeat"
        >
            <View className="flex-1 items-center justify-center px-8">
                <Image
                    source={require('../assets/logo.png')}
                    className="w-80 h-80 mb-24"
                    resizeMode="contain"
                />

                {/* Progress Bar and Quote at bottom */}
                <View className="absolute bottom-16 w-full px-8">
                    {/* Quotes */}
                    <Text
                        className="text-center text-highlight_color text-base font-poppinsLightItalic mb-8"
                    >
                        "{quotes[currentQuote]}"
                    </Text>

                    {/* Progress Bar with Moving PNG */}
                    <View className="w-full">
                        {/* Progress Bar Track */}
                        <View className="w-full h-3 bg-gray-300 rounded-full relative">
                            <View
                                className="h-full bg-highlight_color rounded-full absolute left-0"
                                style={{ width: `${progress}%` }}
                            />
                            {/* Moving PNG Icon */}
                            <Image
                                source={require('../assets/jeepney.png')}
                                className="w-12 h-12 absolute"
                                style={{
                                    left: `${progress}%`,
                                    transform: [{ translateX: -24 }],
                                    top: -20, // Position above the bar
                                }}
                                resizeMode="contain"
                            />
                        </View>

                        <Text
                            style={{ fontFamily: 'PoppinsMedium' }}
                            className="text-center mt-8 text-highlight_color"
                        >
                            {progress}%
                        </Text>
                    </View>
                </View>
            </View>
        </ImageBackground>
    );
}
