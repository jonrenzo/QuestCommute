import React, { useEffect, useState, useRef } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    Alert,
    Dimensions,
    Modal,
    Image,
    ActivityIndicator
} from "react-native";
import MapView, { Polyline, Marker, Circle } from "react-native-maps";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { supabase } from "../lib/supabase";
import { GoogleGenerativeAI} from "@google/generative-ai";

const GOOGLE_API_KEY = "AIzaSyA8VZ5RojnacA1kDfLTjQWeZ1OiYx-dUUY";
const { width, height } = Dimensions.get("window");

const genAI = new GoogleGenerativeAI(GOOGLE_API_KEY);

export default function RoutePreviewScreen({ route, navigation }) {
    const { origin, destination, destinationCoords, selectedMode, points } = route.params;

    const [polylineCoords, setPolylineCoords] = useState([]);
    const [eta, setEta] = useState("");
    const [distance, setDistance] = useState("");
    const [steps, setSteps] = useState([]);
    const [currentLocation, setCurrentLocation] = useState(null);
    const [originCoords, setOriginCoords] = useState(null);
    const [currentStepIndex, setCurrentStepIndex] = useState(0);
    const [isNavigating, setIsNavigating] = useState(false);
    const [remainingDistance, setRemainingDistance] = useState("");
    const [remainingTime, setRemainingTime] = useState("");
    const [heading, setHeading] = useState(0);
    const [showQuestsModal, setShowQuestsModal] = useState(false);

    const [quests, setQuests] = useState([]);
    const [isLoadingQuests, setIsLoadingQuests] = useState(true);

    const mapRef = useRef(null);
    const locationSubscription = useRef(null);

    const [selectedGender, setSelectedGender] = useState("Male");
    const [selectedSkinTone, setSelectedSkinTone] = useState("#F0CAB5");
    const [selectedEyeColor, setSelectedEyeColor] = useState("#D32F2F");
    const [selectedHairColor, setSelectedHairColor] = useState("#000000");
    const [selectedHairstyle, setSelectedHairstyle] = useState(1);
    const [selectedClothingColor, setSelectedClothingColor] = useState("#D32F2F");
    const [selectedGlasses, setSelectedGlasses] = useState("none");
    const [selectedExpression, setSelectedExpression] = useState(1);


    useEffect(() => {
        const loadCharacter = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data } = await supabase
                .from("profiles")
                .select("*")
                .eq("id", user.id)
                .single();

            if (!data) return;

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

    const AvatarMarker = () => (
        <View style={{ width: 70, height: 70, alignItems: 'center', justifyContent: 'center' }}>
            <Image source={baseAssets[selectedSkinTone]} style={{ width: 55, height: 55, position: 'absolute' }} resizeMode="contain" />
            <Image source={eyeAssets[selectedEyeColor]} style={{ width: 55, height: 55, position: 'absolute' }} resizeMode="contain" />
            <Image source={expressionAssets[selectedExpression]} style={{ width: 55, height: 55, position: 'absolute' }} resizeMode="contain" />
            <Image
                source={hairAssets[selectedGender][selectedHairstyle === 1 ? 'hair1' : 'hair2'][hairColorMap[selectedHairColor]]}
                style={{ width: 55, height: 55, position: 'absolute' }}
                resizeMode="contain"
            />
            <Image
                source={clothesAssets[selectedClothingColor]}
                style={{ width: 55, height: 55, position: 'absolute' }}
                resizeMode="contain"
            />
            {selectedGlasses !== "none" && (
                <Image
                    source={glassesAssets[selectedGlasses]}
                    style={{ width: 55, height: 55, position: 'absolute' }}
                    resizeMode="contain"
                />
            )}
        </View>
    );

    const travelModeMap = {
        Walk: "walking",
        Bike: "bicycling",
        Motor: "driving",
        Car: "driving",
        Bus: "transit",
        Train: "transit",
        Ferry: "transit",
    };

    const googleMode = travelModeMap[selectedMode] || "driving";

    useEffect(() => {
        requestLocationPermission();
        fetchRoute();
        // Auto-start navigation when screen loads
        setTimeout(() => {
            startNavigation();
        }, 1000);

        return () => {
            if (locationSubscription.current) {
                locationSubscription.current.remove();
            }
        };
    }, []);

    useEffect(() => {
        if (isNavigating && currentLocation && steps.length > 0) {
            updateNavigationProgress();
        }
    }, [currentLocation, isNavigating]);

    const requestLocationPermission = async () => {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
            Alert.alert("Permission Denied", "Location permission is required for navigation");
            return;
        }

        const location = await Location.getCurrentPositionAsync({});
        const coords = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
        };
        setCurrentLocation(coords);
        setOriginCoords(coords);
    };

    const startNavigation = async () => {
        setIsNavigating(true);

        locationSubscription.current = await Location.watchPositionAsync(
            {
                accuracy: Location.Accuracy.BestForNavigation,
                timeInterval: 1000,
                distanceInterval: 5,
            },
            (location) => {
                const newLocation = {
                    latitude: location.coords.latitude,
                    longitude: location.coords.longitude,
                };
                setCurrentLocation(newLocation);
                setHeading(location.coords.heading || 0);

                if (mapRef.current) {
                    mapRef.current.animateCamera({
                        center: newLocation,
                        pitch: 60,
                        heading: location.coords.heading || 0,
                        zoom: 18,
                    });
                }
            }
        );
    };

    const stopNavigation = () => {
        setIsNavigating(false);
        if (locationSubscription.current) {
            locationSubscription.current.remove();
            locationSubscription.current = null;
        }

        if (mapRef.current && polylineCoords.length > 0) {
            mapRef.current.fitToCoordinates(polylineCoords, {
                edgePadding: { top: 100, bottom: 400, left: 50, right: 50 },
                animated: true,
            });
        }
    };

    const updateNavigationProgress = () => {
        if (!currentLocation || steps.length === 0) return;

        let minDistance = Infinity;
        let closestStepIndex = currentStepIndex;

        for (let i = currentStepIndex; i < steps.length; i++) {
            const stepLocation = steps[i].end_location;
            const distance = calculateDistance(
                currentLocation.latitude,
                currentLocation.longitude,
                stepLocation.latitude,
                stepLocation.longitude
            );

            if (distance < minDistance) {
                minDistance = distance;
                closestStepIndex = i;
            }

            if (distance < 20) {
                setCurrentStepIndex(Math.min(i + 1, steps.length - 1));
                break;
            }
        }

        const distanceToDestination = calculateDistance(
            currentLocation.latitude,
            currentLocation.longitude,
            destinationCoords.latitude,
            destinationCoords.longitude
        );

        if (distanceToDestination < 20) {
            Alert.alert("Arrived!", "You have reached your destination.");
            stopNavigation();
            return;
        }

        const totalRemainingDistance = steps
            .slice(closestStepIndex)
            .reduce((sum, step) => sum + step.distance.value, 0);

        const totalRemainingTime = steps
            .slice(closestStepIndex)
            .reduce((sum, step) => sum + step.duration.value, 0);

        setRemainingDistance(formatDistance(totalRemainingDistance));
        setRemainingTime(formatDuration(totalRemainingTime));
    };

    const calculateDistance = (lat1, lon1, lat2, lon2) => {
        const R = 6371e3;
        const φ1 = (lat1 * Math.PI) / 180;
        const φ2 = (lat2 * Math.PI) / 180;
        const Δφ = ((lat2 - lat1) * Math.PI) / 180;
        const Δλ = ((lon2 - lon1) * Math.PI) / 180;

        const a =
            Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return R * c;
    };

    const formatDistance = (meters) => {
        if (meters < 1000) {
            return `${Math.round(meters)} m`;
        }
        return `${(meters / 1000).toFixed(1)} km`;
    };

    const formatDuration = (seconds) => {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);

        if (hours > 0) {
            return `${hours} hr ${minutes} min`;
        }
        return `${minutes} min`;
    };

    const fetchRoute = async () => {
        // Wait for current location if not available yet
        let locationToUse = currentLocation;
        if (!locationToUse) {
            const location = await Location.getCurrentPositionAsync({});
            locationToUse = {
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
            };
            setCurrentLocation(locationToUse);
        }

        const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${locationToUse.latitude},${locationToUse.longitude}&destination=${destinationCoords.latitude},${destinationCoords.longitude}&mode=${googleMode}&key=${GOOGLE_API_KEY}`;

        const res = await fetch(url);
        const json = await res.json();

        if (json.routes.length > 0) {
            const routeData = json.routes[0];
            const leg = routeData.legs[0];

            setEta(leg.duration.text);
            setDistance(leg.distance.text);
            setRemainingDistance(leg.distance.text);
            setRemainingTime(leg.duration.text);
            setSteps(leg.steps);

            // Set origin coordinates from current location
            setOriginCoords(locationToUse);

            // Decode polyline from each step for more accuracy
            let allPoints = [];
            leg.steps.forEach(step => {
                const stepPoints = decodePolyline(step.polyline.points);
                allPoints = [...allPoints, ...stepPoints];
            });
            setPolylineCoords(allPoints);

            if (mapRef.current) {
                mapRef.current.fitToCoordinates(allPoints, {
                    edgePadding: { top: 100, bottom: 400, left: 50, right: 50 },
                    animated: true,
                });
            }
        }
    };

    const decodePolyline = (t) => {
        let points = [];
        let index = 0,
            lat = 0,
            lng = 0;

        while (index < t.length) {
            let b,
                shift = 0,
                result = 0;

            do {
                b = t.charCodeAt(index++) - 63;
                result |= (b & 0x1f) << shift;
                shift += 5;
            } while (b >= 0x20);

            let dlat = result & 1 ? ~(result >> 1) : result >> 1;
            lat += dlat;

            shift = 0;
            result = 0;

            do {
                b = t.charCodeAt(index++) - 63;
                result |= (b & 0x1f) << shift;
                shift += 5;
            } while (b >= 0x20);

            let dlng = result & 1 ? ~(result >> 1) : result >> 1;
            lng += dlng;

            points.push({
                latitude: lat / 1e5,
                longitude: lng / 1e5,
            });
        }

        return points;
    };

    const stripHtml = (html) => {
        return html.replace(/<[^>]*>/g, "");
    };

    const getManeuverIcon = (maneuver) => {
        const icons = {
            "turn-left": "arrow-back",
            "turn-right": "arrow-forward",
            "turn-slight-left": "arrow-back",
            "turn-slight-right": "arrow-forward",
            "turn-sharp-left": "arrow-back",
            "turn-sharp-right": "arrow-forward",
            "uturn-left": "return-down-back",
            "uturn-right": "return-down-forward",
            "straight": "arrow-up",
            "ramp-left": "arrow-back",
            "ramp-right": "arrow-forward",
            "merge": "git-merge",
            "fork-left": "git-branch",
            "fork-right": "git-branch",
            "roundabout-left": "sync",
            "roundabout-right": "sync",
        };
        return icons[maneuver] || "navigate";
    };

    const recenterMap = () => {
        if (currentLocation && mapRef.current) {
            if (isNavigating) {
                mapRef.current.animateCamera({
                    center: currentLocation,
                    pitch: 60,
                    heading: heading,
                    zoom: 18,
                });
            } else {
                mapRef.current.animateToRegion({
                    ...currentLocation,
                    latitudeDelta: 0.01,
                    longitudeDelta: 0.01,
                });
            }
        }
    };

    const generateAIQuests = async () => {
        setIsLoadingQuests(true);
        try {
            const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-lite" });

            const prompt = `
                Generate 3 quirky, simple, fun scavenger hunt quests for a user going to: "${destination}".
                Return ONLY a JSON array. Do not use Markdown.
                Each object must have: "id" (number), "title" (string), "description" (short string), "points" (number between 10-50).
                The quests should be about finding things visual (e.g., "Find a red car", "Spot a specific type of building").
                Make the quest specific to the destination mentioned.
            `;

            const result = await model.generateContent(prompt);
            const response = await result.response;
            let text = response.text();

            text = text.replace(/```json/g, "").replace(/```/g, "").trim();
            const data = JSON.parse(text);

            setQuests(data);
        } catch (error) {
            console.log("AI Error, using fallback:", error);
            // Fallback quests if AI fails
            setQuests([
                { id: 1, title: "Explorer", description: `Take a photo near ${destination}`, points: 10 },
                { id: 2, title: "Nature", description: "Find a unique tree or plant", points: 10 },
                { id: 3, title: "Transport", description: "Spot a local vehicle", points: 10 },
            ]);
        } finally {
            setIsLoadingQuests(false);
        }
    };

    // Trigger the AI when the screen loads
    useEffect(() => {
        generateAIQuests();
    }, []);

    return (
      <View className="flex-1 bg-white">
        {/* Map */}
        <MapView
          ref={mapRef}
          style={{ flex: 1 }}
          showsUserLocation={true}
          showsMyLocationButton={false}
          showsCompass={false}
          followsUserLocation={isNavigating}
          pitchEnabled={true}
          rotateEnabled={isNavigating}
          customMapStyle={[
            {
              featureType: 'poi',
              elementType: 'labels',
              stylers: [{ visibility: 'on' }],
            },
          ]}
        >
          {/* Route Polyline - Light Blue Background */}
          {polylineCoords.length > 0 && (
            <>
              <Polyline
                coordinates={polylineCoords}
                strokeWidth={10}
                strokeColor="rgba(144, 202, 249, 0.5)"
              />
              <Polyline coordinates={polylineCoords} strokeWidth={6} strokeColor="#2563eb" />
            </>
          )}

          {/* Origin Marker - Blue Circle with Red Center */}
          {originCoords && (
            <>
                <Marker coordinate={originCoords} anchor={{ x: 0.5, y: 0.9 }}>
                    <AvatarMarker />
                </Marker>
              <Circle
                center={originCoords}
                radius={40}
                fillColor="rgba(37, 99, 235, 0.2)"
                strokeColor="#2563eb"
                strokeWidth={3}
              />
              <Circle
                center={originCoords}
                radius={8}
                fillColor="#ef4444"
                strokeColor="#fff"
                strokeWidth={2}
              />
            </>
          )}

          {/* Destination Marker - Blue Pin */}
          <Marker coordinate={destinationCoords}>
            <View className="items-center">
              <View className="rounded-full bg-blue-600 p-3 shadow-lg">
                <Ionicons name="location-sharp" size={24} color="#fff" />
              </View>
              <View
                style={{
                  width: 0,
                  height: 0,
                  backgroundColor: 'transparent',
                  borderStyle: 'solid',
                  borderLeftWidth: 8,
                  borderRightWidth: 8,
                  borderTopWidth: 12,
                  borderLeftColor: 'transparent',
                  borderRightColor: 'transparent',
                  borderTopColor: '#2563eb',
                  marginTop: -2,
                }}
              />
            </View>
          </Marker>
        </MapView>


        {/* Top Info Box during navigation */}
        {isNavigating && steps.length > 0 && (
          <View className="absolute left-4 right-4" style={{ top: 60 }}>
            <View className="rounded-2xl bg-white p-4 shadow-xl">
              <View className="mb-3 flex-row items-center">
                <View className="mr-3 rounded-full bg-blue-100 p-3">
                  <Ionicons
                    name={getManeuverIcon(steps[currentStepIndex]?.maneuver)}
                    size={28}
                    color="#2563eb"
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-2xl font-poppinsBold text-gray-900">
                    {steps[currentStepIndex]?.distance.text}
                  </Text>
                  <Text className="mt-1 text-base text-gray-600 font-poppinsMedium">
                    {stripHtml(steps[currentStepIndex]?.html_instructions || '')}
                  </Text>
                </View>
              </View>

              <View className="flex-row justify-between border-t border-gray-100 pt-3">
                <View>
                  <Text className="mb-1 text-xs text-gray-500 font-poppinsMedium">Remaining</Text>
                  <Text className="font-poppinsSemiBold text-gray-900">{remainingTime}</Text>
                </View>
                <View>
                  <Text className="mb-1 text-xs text-gray-500 font-poppinsMedium">Distance</Text>
                  <Text className="font-poppinsSemiBold text-gray-900">{remainingDistance}</Text>
                </View>
                <View>
                  <Text className="mb-1 text-xs text-gray-500 font-poppinsMedium">Arrival</Text>
                  <Text className="font-poppinsSemiBold text-gray-900">
                    {new Date(Date.now() + parseInt(remainingTime) * 60000).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        )}
          {/* Recenter Button */}
          <TouchableOpacity
              onPress={recenterMap}
              className="absolute right-4 rounded-full bg-white p-3 shadow-lg mt-80"
              style={{ top: isNavigating ? 280 : 80 }}>
              <Ionicons name="locate" size={24} color="#2563eb" />
          </TouchableOpacity>
        {/* Bottom Sheet */}
        <View
          className="absolute bottom-0 w-full bg-white shadow-2xl"
          style={{ borderTopLeftRadius: 24, borderTopRightRadius: 24 }}>
          <View className="px-6 py-6">
            <View className="mb-3 flex-row gap-5 space-x-3">
              <TouchableOpacity
                className="flex-1 items-center rounded-full bg-highlight_color py-4 shadow-sm"
                onPress={() => setShowQuestsModal(true)}>
                <Text className="font-poppinsBold text-base text-white">Quests</Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="items-center rounded-full bg-red-600 px-6 py-4"
                onPress={() => {
                  stopNavigation();
                  navigation.goBack();
                }}>
                <Text className="font-poppinsBold text-white">Cancel</Text>
              </TouchableOpacity>
            </View>

            {/* Finish Button */}
            <TouchableOpacity
              className="items-center rounded-full bg-theme_color py-4 shadow-sm"
              onPress={() => {
                navigation.navigate('FinishScreen', {
                  eta: eta,
                  distance: distance,
                  selectedMode: selectedMode,
                  completedQuests: 3,
                  totalQuests: 3,
                  pointsEarned: 220,
                  experience: 'Bronze',
                });
              }}>
              <Text className="font-poppinsBold text-base text-gray-700">Finish Navigation</Text>
            </TouchableOpacity>

            {/* Next step preview */}
            {steps.length > 0 && currentStepIndex < steps.length - 1 && (
              <View className="mt-4 rounded-xl bg-gray-50 p-4">
                <Text className="mb-2 text-xs font-poppinsSemiBold text-gray-500">THEN</Text>
                <View className="flex-row items-center">
                  <Ionicons
                    name={getManeuverIcon(steps[currentStepIndex + 1]?.maneuver)}
                    size={18}
                    color="#6b7280"
                  />
                  <Text className="ml-3 flex-1 text-sm text-gray-900 font-poppinsMedium">
                    {stripHtml(steps[currentStepIndex + 1]?.html_instructions || '')}
                  </Text>
                  <Text className="text-sm font-poppinsSemiBold text-gray-600">
                    {steps[currentStepIndex + 1]?.distance.text}
                  </Text>
                </View>
              </View>
            )}
          </View>
        </View>

        {/* Quests Modal */}
        <Modal
          visible={showQuestsModal}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setShowQuestsModal(false)}>
          <View className="flex-1 items-center justify-center bg-black/50 px-4">
            <View className="w-full max-w-md rounded-3xl bg-white p-6">
              {/* Header */}
              <View className="mb-2 flex-row items-center justify-between">
                <Text className="text-2xl font-poppinsBold text-gray-900">My Quests</Text>
                <TouchableOpacity onPress={() => setShowQuestsModal(false)}>
                  <Ionicons name="close" size={28} color="#374151" />
                </TouchableOpacity>
              </View>
              <Text className="mb-6 text-gray-500 font-poppinsMedium">Ready to earn more points?</Text>

                {/* Quest List */}
                {isLoadingQuests ? (
                    <View className="py-10 items-center justify-center">
                        <ActivityIndicator size="large" color="#2563eb" />
                        <Text className="mt-4 text-gray-500 font-poppinsMedium">
                            Quest Master is writing your quests to {destination}...
                        </Text>
                    </View>
                ) : (
                    <View className="mb-6 space-y-4">
                        {quests.map((quest, index) => (
                            <View key={index} className="mb-4">
                                <View className="flex-row items-center justify-between">
                                    <View className="flex-1 flex-row items-center">
                                        <View className="mr-3 rounded-full bg-gray-100 p-2">
                                            <Ionicons name="image" size={20} color="#6b7280" />
                                        </View>
                                        <View className="flex-1">
                                            <Text className="mb-1 text-base font-poppinsBold text-gray-900">
                                                {quest.title}
                                            </Text>
                                            <Text className="text-sm text-gray-600 font-poppinsMedium">{quest.description}</Text>
                                            <Text className="mt-1 text-sm font-poppinsSemiBold text-blue-600">
                                                {quest.points} points
                                            </Text>
                                        </View>
                                    </View>
                                    <TouchableOpacity
                                        className="ml-3 rounded-full border-2 border-blue-600 px-6 py-2"
                                        onPress={() => Alert.alert('Upload', `Upload photo for ${quest.title}`)}>
                                        <Text className="text-sm font-poppinsBold text-blue-600">Upload</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ))}
                    </View>
                )}

              {/* Total Points */}
              <View className="flex-row items-center justify-between rounded-2xl bg-gray-50 p-4">
                <View className="flex-row items-center">
                  <View className="mr-3 rounded-full bg-blue-600 p-2">
                    <Ionicons name="receipt-outline" size={24} color="#fff" />
                  </View>
                  <View>
                    <Text className="mb-1 text-xs text-gray-500 font-po">Total Points</Text>
                    <Text className="text-xl font-poppinsBold text-gray-900">{points} points</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    );
}
