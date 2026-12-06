import React, { useState } from "react";
import { View, ScrollView, StyleSheet, ActivityIndicator, Text, RefreshControl } from "react-native";
import { StatusBar } from "expo-status-bar";
// Componentes
import Header from "../components/cita/header";
import Stats from "../components/cita/stats";
import CitaCard from "../components/cita/citaCard";
import StatusBarCustom from "../components/cita/statusCard";

// Helpers (funciones auxiliares)
import { getTipoInfo, formatFecha } from "../components/cita/utilities";
import { useTheme } from "../hooks/useTheme";
import { useCitas } from "../hooks/useCitas";
import { usePermisos } from "../hooks/usePermisos";

export const Citas = () => {
    const { theme } = useTheme();
    const { esDoctor, usuario, cargando: cargandoPermisos } = usePermisos();

    const { citas, cargando, refrescando, error, onPullToRefresh } = useCitas();
    const [doctorActual, setDoctorActual] = useState(null);

    // --- Estado de carga inicial (solo la primera vez) ---
    if (cargando || cargandoPermisos)
        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                <ActivityIndicator size="large" color="#387adf" />
                <Text style={{ marginTop: 12, color: "#64748b" }}>Cargando citas...</Text>
            </View>
        );

    // --- Estado de error solo bloquea la pantalla si nunca hubo datos cargados ---
    if (error && citas.length === 0)
        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                <Text style={{ color: "#e74c3c", padding: 20, textAlign: "center" }}>{error}</Text>
            </View>
        );

    // Extraemos doctores únicos de las citas que llegaron del backend
    const listaDoctores = [...new Map(citas.map((c) => [c.doctor, { id: c.doctor, nombre: c.doctor }])).values()];

    // Nombre del doctor autenticado (viene del bootstrap de permisos)
    const nombreDoctor = `${usuario?.nombre ?? ""} ${usuario?.apellido ?? ""}`.trim();

    // Si el usuario es doctor, no puede cambiar de médico: el backend ya le
    // devuelve únicamente sus citas. Se usa el nombre que viene en las citas
    // y, si hoy no tiene ninguna, el de su perfil.
    const doctorSeleccionado = esDoctor
        ? (listaDoctores[0]?.nombre || nombreDoctor)
        : (doctorActual ?? listaDoctores[0]?.nombre ?? "");

    // Especialidad del doctor seleccionado para mostrar en el header
    const especialidad = citas.find((c) => c.doctor === doctorSeleccionado)?.especialidad ?? "";
    // filtradas por el doctor activo
    const citasDelDoctor = citas.filter((c) => c.doctor === doctorSeleccionado);

    const stats = {
        total: citasDelDoctor.length,
        pendientes: citasDelDoctor.filter((c) => c.estado === "Pendiente").length,
        completadas: citasDelDoctor.filter((c) => c.estado === "Realizadas").length,
    };

    return (
        <View style={theme.containerC}>
            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refrescando}
                        onRefresh={onPullToRefresh}
                        colors={["#387adf"]}
                        tintColor="#387adf"
                    />
                }
            >
                <StatusBar style="dark" />

                {/* Header */}
                <Header
                    doctor={doctorSeleccionado}
                    specialty={especialidad}
                    date={formatFecha(new Date())}
                    listaDoctores={listaDoctores}
                    onSelectDoctor={(nombre) => setDoctorActual(nombre)}
                    mostrarSelector={!esDoctor}
                    textoVacio="No hay doctores con citas disponibles"
                />

                {/* Estadísticas */}
                <Stats stats={stats} />

                {/* Lista de citas del doctor seleccionado */}
                {citasDelDoctor.length > 0 ? (
                    citasDelDoctor.map((cita, index) => (
                        <CitaCard
                            key={cita.id_cita}
                            cita={cita}
                            index={index}
                            tipoInfo={getTipoInfo(cita.categoria)}
                            cambiarEstadoCita={() => {}}
                        />
                    ))
                ) : doctorSeleccionado ? (
                    <Text style={styles.sinCitas}>Sin citas para hoy</Text>
                ) : null}
            </ScrollView>

            {/* Barra de estado inferior */}
            <StatusBarCustom citasDelDia={citas} />
        </View>
    );
};

const styles = StyleSheet.create({
    scrollView: { flex: 1 },
    sinCitas: {
        textAlign: "center",
        color: "#64748b",
        fontSize: 16,
        marginTop: 40,
    },
});
