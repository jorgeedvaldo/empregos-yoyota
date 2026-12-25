import React, { useEffect, useState } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer, useNavigationContainerRef } from '@react-navigation/native';
import * as Notifications from 'expo-notifications';
import { Briefcase, Heart, Sparkles } from 'lucide-react-native';
import HomeScreen from '../screens/HomeScreen';
import ForYouScreen from '../screens/ForYouScreen';
import SavedJobsScreen from '../screens/SavedJobsScreen';
import CategoriesScreen from '../screens/CategoriesScreen';
import JobDetailsScreen from '../screens/JobDetailsScreen';
import AboutScreen from '../screens/AboutScreen';
import { COLORS } from '../constants/theme';
import { FOR_YOU_SCREEN, notificationsSupported } from '../services/notifications';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const tabOptions = (title, Icon) => ({
    title,
    tabBarIcon: ({ color, size }) => <Icon size={size} color={color} />,
});

const Tabs = () => (
    <Tab.Navigator
        screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: COLORS.primary,
            tabBarInactiveTintColor: COLORS.textLight,
            tabBarStyle: { backgroundColor: COLORS.white, borderTopColor: COLORS.lightGray },
            tabBarHideOnKeyboard: true,
        }}
    >
        <Tab.Screen name="Home" component={HomeScreen} options={tabOptions('Vagas', Briefcase)} />
        <Tab.Screen name={FOR_YOU_SCREEN} component={ForYouScreen} options={tabOptions('Para si', Sparkles)} />
        <Tab.Screen name="SavedJobs" component={SavedJobsScreen} options={tabOptions('Guardadas', Heart)} />
    </Tab.Navigator>
);

// Abre "Para si" ao tocar num lembrete, mesmo com o app fechado. Uma mensagem do
// Firebase faz o mesmo se levar o dado personalizado screen=ForYou.
const NotificationTapHandler = ({ navigation }) => {
    const response = Notifications.useLastNotificationResponse();

    useEffect(() => {
        if (response?.notification.request.content.data?.screen !== FOR_YOU_SCREEN) return;
        navigation.navigate('Tabs', { screen: FOR_YOU_SCREEN });
        // Sem isto, a mesma resposta voltaria a ser tratada numa abertura futura.
        Notifications.clearLastNotificationResponse();
    }, [navigation, response]);

    return null;
};

const AppNavigator = () => {
    const navigationRef = useNavigationContainerRef();
    const [navigationReady, setNavigationReady] = useState(false);

    return (
        <NavigationContainer ref={navigationRef} onReady={() => setNavigationReady(true)}>
            <Stack.Navigator
                screenOptions={{
                    headerShown: false,
                    cardStyle: { flex: 1, backgroundColor: COLORS.background },
                }}
            >
                <Stack.Screen name="Tabs" component={Tabs} />
                <Stack.Screen name="Categories" component={CategoriesScreen} />
                <Stack.Screen name="JobDetails" component={JobDetailsScreen} />
                <Stack.Screen name="About" component={AboutScreen} />
            </Stack.Navigator>
            {notificationsSupported && navigationReady && <NotificationTapHandler navigation={navigationRef} />}
        </NavigationContainer>
    );
};

export default AppNavigator;
