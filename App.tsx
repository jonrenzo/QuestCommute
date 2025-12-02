import { ScreenContent } from 'components/ScreenContent';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { NavigationContainer } from "@react-navigation/native";
import './global.css';
import SplashScreen from "./screens/SplashScreen";
import LoadingScreen from "./screens/LoadingScreen";
import LoginScreen from "./screens/LoginScreen";
import SignupScreen from "./screens/SignupScreen";
import CharacterCreationScreen from "./screens/CharacterCreationScreen";
import HomeScreen from "./screens/HomeScreen";
import RoutePreviewScreen from "./screens/RoutePreviewScreen";
import FinishNavigation from "./screens/FinishNavigationScreen";


const Stack = createNativeStackNavigator();


export default function App() {

    const [loaded] = useFonts({
        PoppinsLight: require('./assets/fonts/Poppins-Light.ttf'),
        PoppinsLightItalic: require('./assets/fonts/Poppins-LightItalic.ttf'),
        PoppinsRegular: require('./assets/fonts/Poppins-Regular.ttf'),
        PoppinsMedium: require('./assets/fonts/Poppins-Medium.ttf'),
        PoppinsBold: require('./assets/fonts/Poppins-Bold.ttf'),
        PoppinsSemiBold: require('./assets/fonts/Poppins-SemiBold.ttf'),
        PoppinsExtraBold: require('./assets/fonts/Poppins-ExtraBold.ttf'),
    });

    return (
        <NavigationContainer>
            <Stack.Navigator
                screenOptions={{
                    headerShown: false,
                    animation: 'slide_from_right',
                    animationDuration: 300
            }}>
                <Stack.Screen name="Splash" component={SplashScreen} />
                <Stack.Screen
                    name="Loading"
                    component={LoadingScreen}
                    options={{
                        animation: 'fade',
                        animationDuration: 500
                    }}
                />
                <Stack.Screen name='Login' component={LoginScreen} />
                <Stack.Screen name='Signup' component={SignupScreen} />
                <Stack.Screen name='Character' component={CharacterCreationScreen} />
                <Stack.Screen name='Home' component={HomeScreen} />
                <Stack.Screen name='RoutePreview' component={RoutePreviewScreen} />
                <Stack.Screen name='FinishScreen' component={FinishNavigation} />

            </Stack.Navigator>
        </NavigationContainer>

    );
}
