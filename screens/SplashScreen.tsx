import { View, Text, Image, Pressable } from "react-native";

export default function Splash({ navigation }) {
    return (
        <View className="h-full w-full bg-[#F5F1DC]">
            {/* Top section with logo */}
            <View className="flex-[1] justify-center items-center">
                <Image
                    source={require('../assets/logo.png')}
                    className="w-80 h-110"
                    resizeMode="contain"
                />
            </View>

            {/* Bottom section with buildings and button */}
            <View className="flex-[0.5] bg-highlight_color relative">
                <Image
                    source={require('../assets/buildings.png')}
                    className="w-full h-3/5 absolute bottom-60"
                    resizeMode="cover"
                />

                <View className="absolute bottom-10 w-full items-center px-5">
                    <Pressable className="bg-button_color py-3.5 px-16 rounded-full mb-5" onPress={() => navigation.navigate('Login')}>
                        <Text className="text-white text-sm font-poppinsBold">
                            Get Started
                        </Text>
                    </Pressable>

                    <Text className="text-white text-xs text-center leading-5 font-poppinsLight">
                        Begin your journey—customize your character,{'\n'}
                        choose your path, and turn every destination into{'\n'}
                        an adventure.
                    </Text>
                </View>
            </View>
        </View>
    );
}
