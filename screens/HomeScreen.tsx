import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, Image, Animated, PanResponder, Dimensions, StyleSheet, Modal, TextInput, FlatList, Keyboard } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { useNavigation } from "@react-navigation/native";
import { supabase } from '../lib/supabase';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const MAX_SHEET_HEIGHT = SCREEN_HEIGHT * 0.75;
const MIN_SHEET_HEIGHT = SCREEN_HEIGHT * 0.35;

export default function HomeScreen() {
    const [selectedMode, setSelectedMode] = useState('Motor');
    const [origin, setOrigin] = useState('Getting your location...');
    const [destination, setDestination] = useState('Choose your target destination');
    const [destinationCoords, setDestinationCoords] = useState(null);
    const [currentLocation, setCurrentLocation] = useState(null);
    const [loading, setLoading] = useState(true);

    const navigation = useNavigation();

    // Location search modal
    const [showSearchModal, setShowSearchModal] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);

    // Avatar customization states
    const [selectedGender, setSelectedGender] = useState("Male");
    const [selectedSkinTone, setSelectedSkinTone] = useState("#F0CAB5");
    const [selectedEyeColor, setSelectedEyeColor] = useState("#D32F2F");
    const [selectedHairColor, setSelectedHairColor] = useState("#000000");
    const [selectedHairstyle, setSelectedHairstyle] = useState(1);
    const [selectedClothingColor, setSelectedClothingColor] = useState("#D32F2F");
    const [selectedGlasses, setSelectedGlasses] = useState("none");
    const [selectedExpression, setSelectedExpression] = useState(1);

    const [otherUsers, setOtherUsers] = useState([]);

    const sheetPosition = useRef(new Animated.Value(MAX_SHEET_HEIGHT)).current;
    const mapRef = useRef(null);

    const GOOGLE_API_KEY = "AIzaSyA8VZ5RojnacA1kDfLTjQWeZ1OiYx-dUUY";

    const [distanceKm, setDistanceKm] = useState(0);
    const [points, setPoints] = useState(0);

    const travelModeMultiplier = {
        Walk: 3,
        Bike: 2,
        Motor: 1.2,
        Car: 1,
        Bus: 0.8,
        Train: 0.7,
        Ferry: 1,
        Maps: 0.5,
    };

    const [myUserId, setMyUserId] = useState(null);

    const [currentUserId, setCurrentUserId] = useState(null);


    useEffect(() => {
        const loadUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) setMyUserId(user.id);
        };
        loadUser();
    }, []);


    // Update points when travel mode changes
    useEffect(() => {
        if (!distanceKm) return;

        const basePoints = distanceKm * 5;
        const multiplier = travelModeMultiplier[selectedMode] || 1;

        setPoints(Math.max(5, Math.round(basePoints * multiplier)));
    }, [selectedMode, distanceKm]);

    // Load user's avatar from Supabase
    useEffect(() => {
        const loadCharacter = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data, error } = await supabase
                .from("profiles")
                .select("*")
                .eq("id", user.id)
                .single();

            if (error) return;

            setSelectedGender(data.gender || "Male");
            setSelectedSkinTone(data.skin_tone || "#F0CAB5");
            setSelectedEyeColor(data.eye_color || "#D32F2F");
            setSelectedHairColor(data.hair_color || "#000000");
            setSelectedClothingColor(data.clothing_color || "#D32F2F");
            setSelectedGlasses(data.glasses || "none");
            setSelectedExpression(data.expression || 1);
            setSelectedHairstyle(data.hairstyle || 1);
        };

        loadCharacter();
    }, []);

    // Get current location on mount
    useEffect(() => {
        let isMounted = true;

        const getCurrentLocation = async () => {
            try {
                const { status } = await Location.requestForegroundPermissionsAsync();

                if (!isMounted) return;

                if (status !== 'granted') {
                    setOrigin('Location permission denied');
                    setLoading(false);
                    return;
                }

                const location = await Location.getCurrentPositionAsync({
                    accuracy: Location.Accuracy.Balanced,
                });

                if (!isMounted) return;

                const coords = {
                    latitude: location.coords.latitude,
                    longitude: location.coords.longitude,
                };

                setCurrentLocation(coords);

                try {
                    const address = await Location.reverseGeocodeAsync(coords);
                    if (!isMounted) return;

                    if (address[0]) {
                        const addr = address[0];
                        const formattedAddress = `${addr.street || ''}, ${addr.city || ''}, ${addr.region || ''}`.trim();
                        setOrigin(formattedAddress || 'Current Location');
                    } else {
                        setOrigin('Current Location');
                    }
                } catch (err) {
                    if (!isMounted) return;
                    setOrigin('Current Location');
                }

                setLoading(false);
            } catch (error) {
                console.error('Error getting location:', error);
                if (!isMounted) return;
                setOrigin('Location unavailable');
                setLoading(false);
            }
        };

        getCurrentLocation();

        return () => {
            isMounted = false;
        };
    }, []);

    // Brodcast Location every 10 seconds
    useEffect(() => {
        let interval;
        const sendLocation = async () => {
            if (!currentLocation) return;

            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            await supabase
                .from("online_locations")
                .upsert({
                    user_id: user.id,
                    latitude: currentLocation.latitude,
                    longitude: currentLocation.longitude,
                    updated_at: new Date().toISOString(),
                });
        };

        // send immediately
        sendLocation();

        // update every 10 seconds
        interval = setInterval(sendLocation, 10000);

        return () => clearInterval(interval);
    }, [currentLocation]);

    // Get Other Users Location
    useEffect(() => {
        const fetchOthers = async () => {
            const { data } = await supabase
                .from("online_locations")
                .select("user_id, latitude, longitude, profiles:user_id(username)")


            // Remove self from list
            const { data: { user } } = await supabase.auth.getUser();
            const others = data.filter(u => u.user_id !== user.id);

            setOtherUsers(others);
        };

        fetchOthers();
    }, []);

    // Realtime Subscription
    useEffect(() => {
        if (!currentUserId) return;

        const channel = supabase
            .channel("online-users")
            .on(
                "postgres_changes",
                { event: "*", schema: "public", table: "online_locations" },
                async ({ new: newData }) => {

                    // get username
                    const { data: profile } = await supabase
                        .from("profiles")
                        .select("username")
                        .eq("id", newData.user_id)
                        .single();

                    const enrichedData = {
                        ...newData,
                        profiles: { username: profile?.username || null }
                    };

                    setOtherUsers(prev => {
                        const updated = prev.filter(u => u.user_id !== enrichedData.user_id);
                        if (enrichedData.user_id !== currentUserId) {
                            updated.push(enrichedData);
                        }
                        return updated;
                    });
                }
            )

            .subscribe();

        return () => supabase.removeChannel(channel);
    }, [currentUserId]);


    // Search for locations using geocoding
    const searchLocation = async (query) => {
        if (!query || query.length < 3) {
            setSearchResults([]);
            return;
        }

        setSearchLoading(true);

        try {
            const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(
                query
            )}&types=geocode&components=country:ph&key=${GOOGLE_API_KEY}`;

            const response = await fetch(url);
            const data = await response.json();

            if (!data.predictions) {
                setSearchResults([]);
                setSearchLoading(false);
                return;
            }

            // map predictions to list
            const formattedResults = data.predictions.map((item) => ({
                id: item.place_id,
                name: item.structured_formatting.main_text,
                fullAddress: item.description,
                place_id: item.place_id
            }));

            setSearchResults(formattedResults);
        } catch (e) {
            console.log("Search error:", e);
            setSearchResults([]);
        }

        setSearchLoading(false);
    };

    //compute points based on distance
    const computeDistanceKm = (lat1, lon1, lat2, lon2) => {
        const R = 6371; // km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;

        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) *
            Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);

        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    };

    // Debounce search
    useEffect(() => {
        const delayDebounce = setTimeout(() => {
            if (searchQuery) {
                searchLocation(searchQuery);
            }
        }, 500);

        return () => clearTimeout(delayDebounce);
    }, [searchQuery]);

    const selectDestination = async (location) => {
        try {
            const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${location.place_id}&key=${GOOGLE_API_KEY}`;
            const response = await fetch(url);
            const data = await response.json();

            if (!data.result || !data.result.geometry) return;

            const { lat, lng } = data.result.geometry.location;

            setDestination(location.fullAddress);
            setDestinationCoords({
                latitude: lat,
                longitude: lng,
            });

            if (currentLocation) {
                const dist = computeDistanceKm(
                    currentLocation.latitude,
                    currentLocation.longitude,
                    lat,
                    lng
                );

                setDistanceKm(dist);

                const basePoints = dist * 5;
                const multiplier = travelModeMultiplier[selectedMode] || 1;

                const computedPts = Math.max(5, Math.round(basePoints * multiplier));
                setPoints(computedPts);

            }

            setShowSearchModal(false);
            setSearchQuery("");
            setSearchResults([]);

            // Move map to new place
            if (mapRef.current && currentLocation) {
                mapRef.current.fitToCoordinates(
                    [currentLocation, { latitude: lat, longitude: lng }],
                    {
                        edgePadding: { top: 100, right: 50, bottom: 300, left: 50 },
                        animated: true,
                    }
                );
            }
        } catch (e) {
            console.warn("Place detail fetch error:", e);
        }
    };

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: (_, gestureState) => {
                return Math.abs(gestureState.dy) > 5;
            },
            onPanResponderMove: (_, gestureState) => {
                const newHeight = MAX_SHEET_HEIGHT - gestureState.dy;
                if (newHeight >= MIN_SHEET_HEIGHT && newHeight <= MAX_SHEET_HEIGHT) {
                    sheetPosition.setValue(newHeight);
                }
            },
            onPanResponderRelease: (_, gestureState) => {
                const currentHeight = MAX_SHEET_HEIGHT - gestureState.dy;
                const midPoint = (MAX_SHEET_HEIGHT + MIN_SHEET_HEIGHT) / 2;

                if (gestureState.dy > 0) {
                    if (currentHeight < midPoint) {
                        Animated.spring(sheetPosition, {
                            toValue: MIN_SHEET_HEIGHT,
                            useNativeDriver: false,
                            tension: 50,
                            friction: 8,
                        }).start();
                    } else {
                        Animated.spring(sheetPosition, {
                            toValue: MAX_SHEET_HEIGHT,
                            useNativeDriver: false,
                            tension: 50,
                            friction: 8,
                        }).start();
                    }
                } else {
                    if (currentHeight > midPoint) {
                        Animated.spring(sheetPosition, {
                            toValue: MAX_SHEET_HEIGHT,
                            useNativeDriver: false,
                            tension: 50,
                            friction: 8,
                        }).start();
                    } else {
                        Animated.spring(sheetPosition, {
                            toValue: MIN_SHEET_HEIGHT,
                            useNativeDriver: false,
                            tension: 50,
                            friction: 8,
                        }).start();
                    }
                }
            },
        })
    ).current;

    const travelModes = [
        { id: 'Walk', icon: 'walk', label: 'Walk' },
        { id: 'Bike', icon: 'bicycle', label: 'Bike' },
        { id: 'Motor', icon: 'bicycle', label: 'Motor' },
        { id: 'Car', icon: 'car', label: 'Car' },
        { id: 'Bus', icon: 'bus', label: 'Bus' },
        { id: 'Train', icon: 'train', label: 'Train' },
        { id: 'Ferry', icon: 'boat', label: 'Ferry' },
        { id: 'Maps', icon: 'map', label: 'Maps' },
    ];

    const swapLocations = () => {
        const temp = origin;
        setOrigin(destination);
        setDestination(temp);
    };

    // Avatar asset mappings
    const hairColorMap = {
        "#000000": "black",
        "#5D4037": "brown",
        "#C5B358": "yellow",
        "#E0E0E0": "white",
        "#FF6F00": "orange",
    };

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

    const selectedHairColorName = hairColorMap[selectedHairColor];
    const genderKey = selectedGender === "Other" ? "Male" : selectedGender;
    const hairstyleKey = selectedHairstyle === 1 ? "hair1" : "hair2";

    // Component to render the avatar
    const AvatarMarker = () => (
        <View style={{ width: 75, height: 75, alignItems: 'center', justifyContent: 'center' }}>
            <Image source={baseAssets[selectedSkinTone]} style={{ width: 50, height: 50, position: 'absolute' }} resizeMode="contain" />
            <Image source={eyeAssets[selectedEyeColor]} style={{ width: 50, height: 50, position: 'absolute' }} resizeMode="contain" />
            <Image source={expressionAssets[selectedExpression]} style={{ width: 50, height: 50, position: 'absolute' }} resizeMode="contain" />
            <Image
                source={hairAssets[genderKey][hairstyleKey][selectedHairColorName]}
                style={{ width: 50, height: 50, position: 'absolute' }}
                resizeMode="contain"
            />
            <Image
                source={clothesAssets[selectedClothingColor]}
                style={{ width: 50, height: 50, position: 'absolute' }}
                resizeMode="contain"
            />
            {selectedGlasses !== "none" && (
                <Image
                    source={glassesAssets[selectedGlasses]}
                    style={{ width: 50, height: 50, position: 'absolute' }}
                    resizeMode="contain"
                />
            )}
        </View>
    );

    const AvatarMarkerOther = ({ userId }) => {
        const [avatar, setAvatar] = useState(null);

        useEffect(() => {
            const load = async () => {
                const { data } = await supabase
                    .from("profiles")
                    .select("*")
                    .eq("id", userId)
                    .single();
                setAvatar(data);
            };
            load();
        }, [userId]);

        if (!avatar) return null;

        const g = avatar.gender === "Other" ? "Male" : avatar.gender;
        const hairColor = hairColorMap[avatar.hair_color];
        const hairstyle = avatar.hairstyle === 1 ? "hair1" : "hair2";

        return (
            <View style={{ width: 55, height: 55 }}>
                <Image source={baseAssets[avatar.skin_tone]} style={styles.layer} />
                <Image source={eyeAssets[avatar.eye_color]} style={styles.layer} />
                <Image source={expressionAssets[avatar.expression]} style={styles.layer} />
                <Image source={hairAssets[g][hairstyle][hairColor]} style={styles.layer} />
                <Image source={clothesAssets[avatar.clothing_color]} style={styles.layer} />

                {avatar.glasses !== "none" && (
                    <Image source={glassesAssets[avatar.glasses]} style={styles.layer} />
                )}
            </View>
        );
    };

    const styles = {
        layer: {
            width: 55, height: 55, position: "absolute", resizeMode: "contain"
        }
    };


    return (
        <View className="flex-1 bg-white">
            {/* Map Section */}
            <MapView
                ref={mapRef}
                style={StyleSheet.absoluteFillObject}
                initialRegion={{
                    latitude: 14.5800,
                    longitude: 121.0930,
                    latitudeDelta: 0.1,
                    longitudeDelta: 0.1,
                }}
                showsUserLocation={true}
                showsMyLocationButton={true}
                showsCompass={true}
                showsBuildings={true}
                showsTraffic={false}
            >
                {/* Other Users on Map */}
                {otherUsers.map(u => (
                    <Marker
                        key={u.user_id}
                        coordinate={{ latitude: u.latitude, longitude: u.longitude }}
                        title={u.profiles?.username || "Explorer"}
                        description="Online Player"
                    >
                        <View style={{ alignItems: "center" }}>
                            <AvatarMarkerOther userId={u.user_id} />
                            <Text style={{ marginTop: -10, fontSize: 12, fontWeight: "600" }}>
                                {u.profiles?.username || "Explorer"}
                            </Text>
                        </View>
                    </Marker>
                ))}

                {/* Origin Marker with Custom Avatar */}
                {currentLocation && (
                    <Marker
                        coordinate={currentLocation}
                        title="Your Location"
                        description="Origin"
                    >
                        <AvatarMarker />
                    </Marker>
                )}

                {/* Destination Marker with Custom Image */}
                {destinationCoords && (
                    <Marker
                        coordinate={destinationCoords}
                        title="Destination"
                        description={destination}
                    >
                        <View style={{ alignItems: 'center' }}>
                            <Ionicons name="pin" size={30} color="#2563eb" />
                        </View>
                    </Marker>
                )}


                {/* Route Line */}
                {currentLocation && destinationCoords && (
                    <Polyline
                        coordinates={[currentLocation, destinationCoords]}
                        strokeColor="#2563eb"
                        strokeWidth={4}
                    />
                )}

            </MapView>

            {/* Animated Bottom Sheet */}
            <Animated.View
                style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: sheetPosition,
                    backgroundColor: 'white',
                    borderTopLeftRadius: 24,
                    borderTopRightRadius: 24,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: -2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 8,
                    elevation: 5,
                }}
            >
                <Image
                    source={require('../assets/buildings.png')}
                    className="w-full h-3/5 absolute -bottom-10 opacity-20"
                    resizeMode="cover"
                />

                {/* Drag Handle */}
                <View {...panResponder.panHandlers} className="items-center py-3">
                    <View className="w-12 h-1 bg-gray-300 rounded-full" />
                </View>

                <Animated.ScrollView
                    className="flex-1 px-6"
                    showsVerticalScrollIndicator={false}
                    scrollEnabled={sheetPosition._value > MIN_SHEET_HEIGHT + 50}
                >
                    {/* Header Text */}
                    <View className="-mb-16">
                        <Text className="text-3xl font-poppinsBold text-gray-800">
                            Where do you want
                        </Text>
                        <View className="flex-row items-center">
                            <Text className="text-3xl font-poppinsBold text-gray-800">to </Text>
                            <Text className="text-3xl font-poppinsBold text-orange-500">explore </Text>
                            <Text className="text-3xl font-poppinsBold text-gray-800">today?</Text>
                        </View>
                    </View>

                    {/* Description and Jeepney Image */}
                    <View className="flex-row items-center justify-between">
                        <View className="flex-1 pr-4 mt-10">
                            <Text className="text-gray-600 text-sm leading-5 font-poppinsRegular -mt-10">
                                Pick your next path, begin a quest, and earn points as you explore.
                            </Text>
                        </View>
                        <Image
                            source={require('../assets/icons/jeep.png')}
                            className="w-56 h-56 -mr-8"
                            resizeMode="contain"
                        />
                    </View>

                    {/* Location Selection Card */}
                    <View className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
                        <View className="flex-row items-center mb-3">
                            <View className="w-5 h-5 rounded-full bg-orange-500 items-center justify-center mr-3">
                                {loading ? (
                                    <Ionicons name="ellipsis-horizontal" size={12} color="white" />
                                ) : (
                                    <View className="w-2 h-2 rounded-full bg-white" />
                                )}
                            </View>
                            <Text className="flex-1 text-gray-800 font-poppinsMedium">{origin}</Text>
                        </View>

                        <TouchableOpacity
                            className="flex-row items-center"
                            onPress={() => setShowSearchModal(true)}
                        >
                            <View className="w-6 h-8 items-center justify-center mr-3">
                                <Ionicons name="location" size={24} color="#2563eb" />
                            </View>
                            <Text className="flex-1 text-gray-800 font-poppinsMedium">{destination}</Text>

                            <TouchableOpacity
                                onPress={swapLocations}
                                className="w-10 h-10 bg-blue-600 rounded-full items-center justify-center "
                            >
                                <Ionicons name="swap-vertical" size={20} color="white" />
                            </TouchableOpacity>
                        </TouchableOpacity>
                    </View>

                    {/* Travel Mode Section */}
                    <Text className="text-gray-800 font-poppinsSemiBold text-base mb-4">Travel Mode</Text>

                    <View className="flex-row flex-wrap mb-6">
                        {travelModes.map((mode) => (
                            <TouchableOpacity
                                key={mode.id}
                                onPress={() => setSelectedMode(mode.id)}
                                className="w-1/4 items-center mb-4"
                            >
                                <View
                                    className={`w-14 h-14 rounded-full items-center justify-center mb-2 ${
                                        selectedMode === mode.id ? 'bg-blue-600' : 'bg-white border border-gray-200'
                                    }`}
                                >
                                    <Ionicons
                                        name={mode.icon}
                                        size={24}
                                        color={selectedMode === mode.id ? 'white' : '#4B5563'}
                                    />
                                </View>
                                <Text className={`text-xs ${selectedMode === mode.id ? 'text-blue-600 font-poppinsSemiBold' : 'text-gray-600 font-poppinsRegular'}`}>
                                    {mode.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Points Display */}
                    <View className="flex-row items-center justify-between bg-white border border-gray-200 rounded-xl p-4 mb-6">
                        <View>
                            <Text className="text-gray-800 font-poppinsSemiBold">Distance:</Text>
                            <Text className="text-gray-600 font-poppinsRegular">
                                {distanceKm.toFixed(2)} km
                            </Text>
                        </View>

                        <View className="flex-row items-center">
                            <Ionicons name="sparkles" size={20} color="#2563eb" />
                            <Text className="text-blue-600 font-poppinsBold text-lg ml-2">
                                {points} points
                            </Text>
                        </View>
                    </View>


                    {/* Start Adventure Button */}
                    <TouchableOpacity
                        onPress={() => navigation.navigate("RoutePreview", {
                            origin,
                            destination,
                            destinationCoords,
                            selectedMode,
                            points
                        })}
                        className="overflow-hidden rounded-full mb-6 bg-highlight_color flex justify-center items-center h-12">
                        <Text className="text-white font-poppinsBold text-lg">Start Adventure</Text>
                    </TouchableOpacity>
                </Animated.ScrollView>

                {/* Bottom Navigation */}
                <View className="flex-row bg-white border-t border-gray-200 pt-2 pb-6 px-6">
                    <TouchableOpacity className="flex-1 items-center">
                        <Ionicons name="home" size={24} color="#2563eb" />
                        <Text className="text-blue-600 text-xs mt-1 font-medium">Home</Text>
                    </TouchableOpacity>

                    <TouchableOpacity className="flex-1 items-center">
                        <Ionicons name="time-outline" size={24} color="#9CA3AF" />
                        <Text className="text-gray-400 text-xs mt-1">History</Text>
                    </TouchableOpacity>

                    <TouchableOpacity className="flex-1 items-center">
                        <Ionicons name="bag-outline" size={24} color="#9CA3AF" />
                        <Text className="text-gray-400 text-xs mt-1">Shop</Text>
                    </TouchableOpacity>

                    <TouchableOpacity className="flex-1 items-center">
                        <Ionicons name="person-outline" size={24} color="#9CA3AF" />
                        <Text className="text-gray-400 text-xs mt-1">Account</Text>
                    </TouchableOpacity>
                </View>
            </Animated.View>

            {/* Location Search Modal */}
            <Modal
                visible={showSearchModal}
                animationType="slide"
                transparent={false}
                onRequestClose={() => setShowSearchModal(false)}
            >
                <View className="flex-1 bg-white">

                    {/* TOP BAR */}
                    <View className="bg-[#002CC4] pt-12 pb-6 px-4 rounded-b-3xl">
                        <TouchableOpacity
                            onPress={() => {
                                setShowSearchModal(false);
                                setSearchQuery("");
                                setSearchResults([]);
                            }}
                            className="mb-4"
                        >
                            <Ionicons name="arrow-back" size={26} color="white" />
                        </TouchableOpacity>

                        {/* PICK UP AT */}
                        <Text className="text-white text-sm font-poppinsMedium mb-2">
                            Starting Point
                        </Text>

                        <View className="bg-white/15 rounded-2xl px-4 py-3 mb-4 flex-row items-center">
                            <Ionicons name="radio-button-on" size={20} color="white" />
                            <Text className="flex-1 ml-3 text-white font-poppinsMedium">
                                {origin}
                            </Text>

                            {/* Swap icon */}
                            <TouchableOpacity
                                onPress={swapLocations}
                                className="w-10 h-10 rounded-full bg-white/20 items-center justify-center"
                            >
                                <Ionicons name="swap-vertical" size={20} color="white" />
                            </TouchableOpacity>
                        </View>

                        {/* DESTINATION INPUT */}
                        <Text className="text-white text-sm font-poppinsMedium mb-2">
                            Where to?
                        </Text>

                        <View className="bg-white rounded-2xl px-4 py-3 flex-row items-center">
                            <Ionicons name="location" size={20} color="#2563eb" />
                            <TextInput
                                className="flex-1 ml-3 font-poppinsMedium text-gray-500"
                                placeholder="Search destination"
                                value={searchQuery}
                                onChangeText={setSearchQuery}
                            />
                            {searchQuery.length > 0 && (
                                <TouchableOpacity onPress={() => setSearchQuery("")}>
                                    <Ionicons name="close" size={20} color="#6B7280" />
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>

                    {/* RESULTS LIST */}
                    <FlatList
                        data={searchResults}
                        keyExtractor={(item) => item.id}
                        contentContainerStyle={{ paddingTop: 20 }}
                        ListEmptyComponent={
                            <View className="items-center justify-center py-12">
                                {searchLoading ? (
                                    <Text className="text-gray-500 font-poppinsRegular">
                                        Searching...
                                    </Text>
                                ) : searchQuery.length > 0 ? (
                                    <Text className="text-gray-500 font-poppinsRegular">
                                        No results found
                                    </Text>
                                ) : (
                                    <View className="items-center px-6">
                                        <Ionicons name="location-outline" size={48} color="#9CA3AF" />
                                        <Text className="text-gray-500 font-poppinsRegular mt-4 text-center">
                                            Search for a destination
                                        </Text>
                                    </View>
                                )}
                            </View>
                        }
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                onPress={() => selectDestination(item)}
                                className="flex-row items-center px-5 py-4 border-b border-gray-100"
                            >
                                <View className="flex-1">
                                    <Text className="font-poppinsSemiBold text-gray-900">
                                        {item.name}
                                    </Text>
                                    <Text className="font-poppinsRegular text-sm text-gray-500">
                                        {item.fullAddress}
                                    </Text>
                                </View>

                                {/* Star icon */}
                                <TouchableOpacity>
                                    <Ionicons name="star-outline" size={22} color="#002CC4" />
                                </TouchableOpacity>
                            </TouchableOpacity>
                        )}
                    />
                </View>
            </Modal>

        </View>
    );
}
