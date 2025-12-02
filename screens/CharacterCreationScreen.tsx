import {View, Text, TextInput, Pressable, ScrollView, Image, ImageBackground} from "react-native";
import React, { useState, useEffect } from "react";
import { Ionicons } from '@expo/vector-icons';
import { supabase } from "../lib/supabase";
import { LinearGradient } from 'expo-linear-gradient';


export default function CharacterCreationScreen({ navigation }) {

    const [username, setUsername] = useState("");
    const [selectedRole, setSelectedRole] = useState("Student");
    const [selectedGender, setSelectedGender] = useState("Male");
    const [selectedSkinTone, setSelectedSkinTone] = useState("#F0CAB5");
    const [selectedEyeColor, setSelectedEyeColor] = useState("#D32F2F");
    const [selectedHairColor, setSelectedHairColor] = useState("#000000");
    const [selectedHairstyle, setSelectedHairstyle] = useState(1);
    const [selectedClothingColor, setSelectedClothingColor] = useState("#D32F2F");
    const [selectedGlasses, setSelectedGlasses] = useState("none");
    const [selectedExpression, setSelectedExpression] = useState(1);

    const genders = ["Male", "Female", "Other"];
    const roles = ["Student", "Worker", "Adventurer"];

    const skinTones = [
        "#512610", "#78482E", "#D9A183", "#F0CAB5", "#FFEADF"
    ];

    const eyeColors = [
        "#D32F2F", "#F57C00", "#FDD835", "#689F38", "#1976D2"
    ];

    const hairColors = [
        "#000000", "#5D4037", "#C5B358", "#E0E0E0", "#FF6F00"
    ];

    const clothingColors = [
        "#D32F2F", "#1976D2"
    ];

    /** MAP HAIR COLOR HEX → NAME */
    const hairColorMap = {
        "#000000": "black",
        "#5D4037": "brown",
        "#C5B358": "yellow",
        "#E0E0E0": "white",
        "#FF6F00": "orange",
    };

    const selectedHairColorName = hairColorMap[selectedHairColor];
    const genderKey = selectedGender === "Other" ? "Male" : selectedGender; // Default to male assets

    /** LOAD USERNAME FROM SUPABASE */
    useEffect(() => {
        const loadCharacter = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data, error } = await supabase
                .from("profiles")
                .select("*")
                .eq("id", user.id)
                .single();

            if (error) return; // No profile yet

            // Load all saved values
            setUsername(data.username || "");
            setSelectedGender(data.gender || "Male");
            setSelectedRole(data.role || "Student");
            setSelectedSkinTone(data.skin_tone || "#C68642");
            setSelectedEyeColor(data.eye_color || "#D32F2F");
            setSelectedHairColor(data.hair_color || "#000000");
            setSelectedClothingColor(data.clothing_color || "#D32F2F");
            setSelectedGlasses(data.glasses || "none");
            setSelectedExpression(data.expression || 1);
            setSelectedHairstyle(data.hairstyle || 1);

        };

        loadCharacter();
    }, []);

    /** AVATAR LAYER ASSETS */
    const baseAssets = {
        "#512610": require("../assets/avatar/base/base1.png"),
        "#78482E": require("../assets/avatar/base/base2.png"),
        "#D9A183": require("../assets/avatar/base/base3.png"),
        "#F0CAB5": require("../assets/avatar/base/base4.png"),
        "#FFEADF": require("../assets/avatar/base/base5.png"),
    };

    const eyeAssets = {
        "#D32F2F": require("../assets/avatar/eyes/eyes1.png"),
        "#F57C00": require("../assets/avatar/eyes/eyes2.png"),
        "#FDD835": require("../assets/avatar/eyes/eyes3.png"),
        "#689F38": require("../assets/avatar/eyes/eyes4.png"),
        "#1976D2": require("../assets/avatar/eyes/eyes5.png"),
    };

    const expressionAssets = {
        1: require("../assets/avatar/expressions/expression1.png"),
        2: require("../assets/avatar/expressions/expression2.png"),
        3: require("../assets/avatar/expressions/expression3.png"),
        4: require("../assets/avatar/expressions/expression4.png"),
        5: require("../assets/avatar/expressions/expression5.png"),
    };

    const hairAssets = {
        Male: {
            hair1: {
                black: require("../assets/avatar/hair/male/hair1_black.png"),
                brown: require("../assets/avatar/hair/male/hair1_brown.png"),
                orange: require("../assets/avatar/hair/male/hair1_orange.png"),
                white: require("../assets/avatar/hair/male/hair1_white.png"),
                yellow: require("../assets/avatar/hair/male/hair1_yellow.png"),
            },
            hair2: {
                black: require("../assets/avatar/hair/male/hair2_black.png"),
                brown: require("../assets/avatar/hair/male/hair2_brown.png"),
                orange: require("../assets/avatar/hair/male/hair2_orange.png"),
                white: require("../assets/avatar/hair/male/hair2_white.png"),
                yellow: require("../assets/avatar/hair/male/hair2_yellow.png"),
            }
        },
        Female: {
            hair1: {
                black: require("../assets/avatar/hair/female/hair1_black.png"),
                brown: require("../assets/avatar/hair/female/hair1_brown.png"),
                orange: require("../assets/avatar/hair/female/hair1_orange.png"),
                white: require("../assets/avatar/hair/female/hair1_white.png"),
                yellow: require("../assets/avatar/hair/female/hair1_yellow.png"),
            },
            hair2: {
                black: require("../assets/avatar/hair/female/hair2_black.png"),
                brown: require("../assets/avatar/hair/female/hair2_brown.png"),
                orange: require("../assets/avatar/hair/female/hair2_orange.png"),
                white: require("../assets/avatar/hair/female/hair2_white.png"),
                yellow: require("../assets/avatar/hair/female/hair2_yellow.png"),
            }
        }
    };

    const clothesAssets = {
        "#D32F2F": require("../assets/avatar/clothes/clothes_red.png"),
        "#1976D2": require("../assets/avatar/clothes/clothes_blue.png"),
    };

    const glassesAssets = {
        1: require("../assets/avatar/glasses/glasses.png"),
    };

    /** SAVE CHARACTER */
    const handleStartAdventure = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { error } = await supabase
            .from("profiles")
            .upsert({
                id: user.id,
                username,
                gender: selectedGender,
                role: selectedRole,
                skin_tone: selectedSkinTone,
                eye_color: selectedEyeColor,
                hair_color: selectedHairColor,
                hairstyle: selectedHairstyle,
                clothing_color: selectedClothingColor,
                glasses: selectedGlasses,
                expression: selectedExpression,
            });

        if (error) {
            console.log("Error saving:", error);
            return;
        }

        console.log("Character saved!");
        navigation.navigate("Home");
    };


    /** DETERMINE HAIRSTYLE KEY */
    const hairstyleKey = selectedHairstyle === 1 ? "hair1" : "hair2";

    return (

            <View className="flex-1 bg-white">

                {/* HEADER */}
                <View className="bg-[#0033CC] pt-12 pb-4 px-6 flex-row items-center">
                    <Text className="flex-1 text-center text-white text-xl font-poppinsBold mr-7">
                        Edit Avatar
                    </Text>
                </View>

                <ScrollView className="flex-1" stickyHeaderIndices={[0]}>

                    <LinearGradient
                        colors={['rgba(238,174,202,1)', 'rgba(148,187,233,1)']}
                        start={{ x: 0.5, y: 0.5 }}   // center
                        end={{ x: 1, y: 1 }}         // expands outward
                        style={{ flex: 1 }}
                    >
                        {/* STICKY AVATAR PREVIEW */}
                        <View className="items-center py-6 border-b border-gray-200">
                            <View className="w-56 h-56 items-end justify-center relative">

                                {/* BASE */}
                                <Image source={baseAssets[selectedSkinTone]} className="w-full h-full absolute" resizeMode="contain" />

                                {/* EYES */}
                                <Image source={eyeAssets[selectedEyeColor]} className="w-full h-full absolute" resizeMode="contain" />

                                {/* EXPRESSION */}
                                <Image source={expressionAssets[selectedExpression]} className="w-full h-full absolute" resizeMode="contain" />

                                {/* HAIR */}
                                <Image
                                    source={hairAssets[genderKey][hairstyleKey][selectedHairColorName]}
                                    className="w-full h-full absolute"
                                    resizeMode="contain"
                                />

                                {/* CLOTHES */}
                                <Image
                                    source={clothesAssets[selectedClothingColor]}
                                    className="w-full h-full absolute"
                                    resizeMode="contain"
                                />

                                {/* GLASSES */}
                                {selectedGlasses !== "none" && (
                                    <Image
                                        source={glassesAssets[selectedGlasses]}
                                        className="w-full h-full absolute"
                                        resizeMode="contain"
                                    />
                                )}
                            </View>
                        </View>
                    </LinearGradient>


                    {/* === CUSTOMIZATION PANEL === */}
                    <View className="bg-white mx-4 rounded-3xl border-4 border-[#0033CC] p-6 mt-5">

                        {/* USERNAME */}
                        <Text className="text-base font-poppinsSemiBold mb-2">Username</Text>
                        <TextInput
                            className="bg-gray-50 border border-gray-300 px-4 py-3 rounded-xl mb-6 font-poppinsRegular"
                            value={username}
                            onChangeText={setUsername}
                        />

                        {/* GENDER */}
                        <Text className="text-base font-poppinsSemiBold mb-3">Gender</Text>
                        <View className="flex-row justify-between mb-6">
                            {genders.map(gender => (
                                <Pressable
                                    key={gender}
                                    onPress={() => setSelectedGender(gender)}
                                    className={`flex-1 mx-1 py-3 rounded-xl border-2 ${
                                        selectedGender === gender ? "bg-[#0033CC] border-[#0033CC]" : "bg-white border-gray-300"
                                    }`}
                                >
                                    <Text
                                        className={`text-center font-poppinsSemiBold ${
                                            selectedGender === gender ? "text-white" : "text-gray-700"
                                        }`}
                                    >
                                        {gender}
                                    </Text>
                                </Pressable>
                            ))}
                        </View>

                        {/* ROLE */}
                        <Text className="text-base font-poppinsSemiBold mb-3">Role</Text>
                        <View className="flex-row justify-between mb-6">
                            {roles.map(role => (
                                <Pressable
                                    key={role}
                                    onPress={() => setSelectedRole(role)}
                                    className={`flex-1 mx-1 py-3 rounded-xl border-2 ${
                                        selectedRole === role ? "bg-[#0033CC] border-[#0033CC]" : "bg-white border-gray-300"
                                    }`}
                                >
                                    <Text
                                        className={`text-center font-poppinsSemiBold ${
                                            selectedRole === role ? "text-white" : "text-gray-700"
                                        }`}
                                    >
                                        {role}
                                    </Text>
                                </Pressable>
                            ))}
                        </View>

                        {/* SKIN TONE */}
                        <Text className="text-base font-poppinsSemiBold mb-3">Skin tone</Text>
                        <View className="flex-row justify-between mb-6">
                            {skinTones.map(color => (
                                <Pressable
                                    key={color}
                                    onPress={() => setSelectedSkinTone(color)}
                                    className={`w-14 h-14 rounded-xl border-2 ${
                                        selectedSkinTone === color ? "border-[#0033CC]" : "border-gray-300"
                                    }`}
                                    style={{ backgroundColor: color }}
                                />
                            ))}
                        </View>

                        {/* EYE COLOR */}
                        <Text className="text-base font-poppinsSemiBold mb-3">Eye color</Text>
                        <View className="flex-row justify-between mb-6">
                            {eyeColors.map(color => (
                                <Pressable
                                    key={color}
                                    onPress={() => setSelectedEyeColor(color)}
                                    className={`w-14 h-14 rounded-xl border-2 ${
                                        selectedEyeColor === color ? "border-[#0033CC]" : "border-gray-300"
                                    }`}
                                    style={{ backgroundColor: color }}
                                />
                            ))}
                        </View>

                        {/* EXPRESSION */}
                        <Text className="text-base font-poppinsSemiBold mb-3">Expression</Text>

                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            className="mb-6"
                            contentContainerStyle={{ paddingRight: 20 }}
                        >
                            {[1, 2, 3, 4, 5].map((expr) => (
                                <Pressable
                                    key={expr}
                                    onPress={() => setSelectedExpression(expr)}
                                    className={`w-20 h-20 mr-3 rounded-xl border-2 ${
                                        selectedExpression === expr ? "border-[#0033CC]" : "border-gray-300"
                                    }`}
                                >
                                    <Image
                                        source={expressionAssets[expr]}
                                        className="w-full h-full rounded-xl"
                                        resizeMode="contain"
                                    />
                                </Pressable>
                            ))}
                        </ScrollView>


                        {/* HAIR COLOR */}
                        <Text className="text-base font-poppinsSemiBold mb-3">Hair color</Text>
                        <View className="flex-row justify-between mb-6">
                            {hairColors.map(color => (
                                <Pressable
                                    key={color}
                                    onPress={() => setSelectedHairColor(color)}
                                    className={`w-14 h-14 rounded-xl border-2 ${
                                        selectedHairColor === color ? "border-[#0033CC]" : "border-gray-300"
                                    }`}
                                    style={{ backgroundColor: color }}
                                />
                            ))}
                        </View>

                        {/* HAIRSTYLE */}
                        <Text className="text-base font-poppinsSemiBold mb-3">Hairstyle</Text>
                        <View className="flex-row mb-6">

                            {/* Hair 1 */}
                            <Pressable
                                onPress={() => setSelectedHairstyle(1)}
                                className={`w-24 h-24 mr-3 rounded-xl border-2 ${
                                    selectedHairstyle === 1 ? "border-[#0033CC]" : "border-gray-300"
                                }`}
                            >
                                <Image
                                    source={hairAssets[genderKey].hair1[selectedHairColorName]}
                                    className="w-full h-full rounded-xl"
                                    resizeMode="contain"
                                />
                            </Pressable>

                            {/* Hair 2 */}
                            <Pressable
                                onPress={() => setSelectedHairstyle(2)}
                                className={`w-24 h-24 mr-3 rounded-xl border-2 ${
                                    selectedHairstyle === 2 ? "border-[#0033CC]" : "border-gray-300"
                                }`}
                            >
                                <Image
                                    source={hairAssets[genderKey].hair2[selectedHairColorName]}
                                    className="w-full h-full rounded-xl"
                                    resizeMode="contain"
                                />
                            </Pressable>
                        </View>

                        {/* CLOTHING */}
                        <Text className="text-base font-poppinsSemiBold mb-3">Clothing color</Text>
                        <View className="flex-row flex-wrap mb-6">
                            {clothingColors.map(color => (
                                <Pressable
                                    key={color}
                                    onPress={() => setSelectedClothingColor(color)}
                                    className={`w-14 h-14 rounded-xl border-2 mr-3 mb-3 ${
                                        selectedClothingColor === color ? "border-[#0033CC]" : "border-gray-300"
                                    }`}
                                    style={{ backgroundColor: color }}
                                />
                            ))}
                        </View>

                        {/* GLASSES */}
                        <Text className="text-base font-poppinsSemiBold mb-3">Glasses</Text>
                        <View className="flex-row mb-6">
                            <Pressable
                                onPress={() => setSelectedGlasses("none")}
                                className={`w-24 h-24 mr-3 rounded-xl items-center justify-center border-2 ${
                                    selectedGlasses === "none" ? "border-[#0033CC]" : "border-gray-300"
                                }`}
                            >
                                <Ionicons name="close" size={40} color="#E0E0E0" />
                            </Pressable>

                            <Pressable
                                onPress={() => setSelectedGlasses(1)}
                                className={`w-24 h-24 mr-3 rounded-xl border-2 items-center justify-center ${
                                    selectedGlasses === 1 ? "border-[#0033CC]" : "border-gray-300"
                                }`}
                            >
                                <Image
                                    source={glassesAssets[1]}
                                    className="w-full h-full"
                                    resizeMode="contain"
                                />
                            </Pressable>
                        </View>

                    </View>

                    {/* START BUTTON */}
                    <View className="px-4 py-6">
                        <Pressable
                            className="bg-[#FF6B35] py-4 rounded-full"
                            onPress={handleStartAdventure}
                        >
                            <Text className="text-white text-lg font-poppinsBold text-center">
                                Start your Adventure
                            </Text>
                        </Pressable>
                    </View>

                </ScrollView>
            </View>
    );
}
