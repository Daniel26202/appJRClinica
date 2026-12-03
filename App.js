import { StyleSheet, Text, ImageBackground, Image } from "react-native";
import { useState, useEffect } from "react";

import { Navigation } from "./navigation/navigation";
import { ThemeCont } from "./hooks/useTheme";
import { activarPinning } from "./services/sslPinning"; 

export default function App() {
    // El pinning se activa antes de pintar la app para que la primera
    // petición (login, permisos) ya salga con la validación del certificado.
    const [pinningListo, setPinningListo] = useState(false);
    const [errorPinning, setErrorPinning] = useState(false);

    useEffect(() => {
        activarPinning()
            .then(() => setPinningListo(true))
            .catch((error) => {
                // Si la configuración del pin falla, se corta el acceso en vez
                // de seguir sin validarlo: eso es justo lo que evita el MITM.
                console.warn("[SSL Pinning] No se pudo activar:", error);
                setErrorPinning(true);
            });
    }, []);

    if (errorPinning) {
        return (
            <Text style={{ marginTop: 80, textAlign: "center" }}>
                No se pudo verificar la conexión segura.
            </Text>
        );
    }

    // Espera a que termine la validación para no dejar salir peticiones antes.
    if (!pinningListo) return null;

    return (
        <ThemeCont>
            <Navigation />
        </ThemeCont>
    );
}
