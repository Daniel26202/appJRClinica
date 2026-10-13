import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator  } from "@react-navigation/stack";

import { Login } from "../views/Login";
import { RecuperarPassword } from "../views/recuperarPassword";
import { Settings } from "../views/Settings";
import { MainDrawer } from "../navigation/drawer";
import {navigationRef} from "./navigationRef";

import { useTheme } from "../hooks/useTheme";

const Stack = createStackNavigator ();

export function Navigation() {
    const { DarkMode } = useTheme();
    return (
        <NavigationContainer ref={navigationRef}>
            <Stack.Navigator
                initialRouteName="Login"
                screenOptions={{
                    headerStyle: { backgroundColor: "#387adf" },
                    headerTintColor: DarkMode ? "#272727ff" : "#fff",
                }}
            >
                <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />
                <Stack.Screen name="Main" component={MainDrawer} options={{ headerShown: false }} />
                <Stack.Screen name="RecuperarPassword" component={RecuperarPassword} options={{ headerShown: false }} />
                <Stack.Screen name="Settings" component={Settings} options={{ headerShown: false }} />
            </Stack.Navigator>
        </NavigationContainer>
    );
}
