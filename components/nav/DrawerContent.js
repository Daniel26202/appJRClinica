import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { DrawerContentScrollView, DrawerItemList } from "@react-navigation/drawer";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../hooks/useTheme";
import { loginService } from "../../services/loginService";

export function DrawerContent(props) {
    const { DarkMode } = useTheme();

    const handleLogout = () => {
        Alert.alert("Cerrar Sesión", "¿Estás seguro de que deseas cerrar sesión?", [
            { text: "Cancelar", style: "cancel" },
            {
                text: "Cerrar Sesión",
                onPress: async () => {
                    await loginService.cerrarSesion(); // borra el token guardado en el teléfono
                    props.navigation.replace("Login");
                },
                style: "destructive",
            },
        ]);
    };

    return (
        <View style={{ flex: 1 }}>
            {/* lista normal del drawer: Inicio, Citas, Hospitalización, etc*/}
            <DrawerContentScrollView {...props}>
                <DrawerItemList {...props} />
            </DrawerContentScrollView>

            {/* separado del resto, fijo al fondo del drawer */}
            <View style={[styles.footer, { borderTopColor: DarkMode ? "#3b3b3b" : "#e2e8f0" }]}>
                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <Ionicons name="log-out" size={22} color="#e74c3c" />
                    <Text style={styles.logoutText}>Cerrar Sesión</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    footer: {
        borderTopWidth: 1,
        padding: 16,
        paddingBottom: 24,
    },
    logoutButton: {
        flexDirection: "row",
        alignItems: "center",
    },
    logoutText: {
        marginLeft: 12,
        fontSize: 16,
        fontWeight: "500",
        color: "#e74c3c",
    },
});
