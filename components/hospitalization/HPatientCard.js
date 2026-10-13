import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../hooks/useTheme";

// fila reutilizable del modal: ícono + etiqueta + valor
const FilaExpediente = ({ icon, color, label, value, DarkMode }) => (
    <View style={styles.filaExpediente}>
        <Ionicons name={icon} size={18} color={color} style={{ marginTop: 2 }} />
        <View style={{ marginLeft: 10, flex: 1 }}>
            <Text style={[styles.filaLabel, { color: DarkMode ? "#387adf" : "#000", fontWeight: "bold" }]}>{label}</Text>
            <Text style={[styles.filaValue, { color: DarkMode ? "#fff" : "#000" }]}>{value ?? "—"}</Text>
        </View>
    </View>
);

export const HPatientCard = ({ patient, getStatusColor, getStatusIcon }) => {
    const { theme, DarkMode } = useTheme();
    const [modalVisible, setModalVisible] = useState(false);

    return (
        <View style={theme.card}>
            {/* Encabezado: nombre + estado */}
            <View style={styles.header}>
                <View style={{ flex: 1 }}>
                    <Text style={theme.name}>{patient.paciente}</Text>
                    <Text style={theme.age}>
                        {patient.edad} años • {patient.cedula}
                    </Text>
                </View>
                <View style={[styles.status, { backgroundColor: getStatusColor(patient.status) }]}>
                    <Ionicons name={getStatusIcon(patient.status)} size={14} color="#fff" />
                    <Text style={styles.statusText}>{patient.status.toUpperCase()}</Text>
                </View>
            </View>

            {/* Fecha de ingreso */}
            <View style={styles.row}>
                <Ionicons name="calendar" size={16} color="#797979" />
                <Text style={theme.detail}>Ingreso: {patient.ingreso?.replace("T", " ").slice(0, 16) ?? "—"}</Text>
            </View>

            {/* Diagnóstico */}
            <Text style={theme.diagnosis}>Diagnóstico: {patient.diagnostico}</Text>

            {/* Doctor */}
            <View style={styles.row}>
                <Ionicons name="medical" size={16} color="#387adf" />
                <Text style={theme.detail}>Médico: {patient.doctor}</Text>
            </View>

            {/* Botón expediente: abre el modal */}
            <TouchableOpacity style={styles.action} onPress={() => setModalVisible(true)}>
                <Ionicons name="document-text" size={16} color="#387adf" />
                <Text style={styles.actionText}>Ver Expediente</Text>
            </TouchableOpacity>

            {/* Modal del expediente completo */}
            <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
                <View style={styles.overlay}>
                    {/* Fondo que cierra el modal */}
                    <Pressable style={StyleSheet.absoluteFillObject} onPress={() => setModalVisible(false)} />

                    {/* Contenedor principal */}
                    <View
                        style={[
                            styles.modalContainer,
                            {
                                backgroundColor: DarkMode ? "#1e1e1e" : "#fff",
                            },
                        ]}
                    >
                        <View
                            style={[
                                styles.indicator,
                                {
                                    backgroundColor: DarkMode ? "#c4c4c4" : "#e2e8f0",
                                },
                            ]}
                        />

                        <Text
                            style={[
                                styles.modalTitle,
                                {
                                    color: DarkMode ? "#fff" : "#1e293b",
                                },
                            ]}
                        >
                            Expediente
                        </Text>

                        {/* Único ScrollView */}
                        <ScrollView
                            style={styles.expedienteScroll}
                            contentContainerStyle={styles.expedienteContent}
                            showsVerticalScrollIndicator={true}
                            nestedScrollEnabled
                            keyboardShouldPersistTaps="handled"
                        >
                            <FilaExpediente
                                DarkMode={DarkMode}
                                icon="person"
                                color="#387adf"
                                label="Paciente"
                                value={patient.paciente}
                            />

                            <FilaExpediente
                                DarkMode={DarkMode}
                                icon="card"
                                color="#387adf"
                                label="Cédula"
                                value={`${patient.nacionalidad ?? ""}-${patient.cedula}`}
                            />

                            <FilaExpediente
                                DarkMode={DarkMode}
                                icon="hourglass"
                                color="#f59e0b"
                                label="Edad"
                                value={`${patient.edad} años`}
                            />

                            <FilaExpediente
                                DarkMode={DarkMode}
                                icon="calendar"
                                color="#797979"
                                label="Ingreso"
                                value={patient.ingreso?.replace("T", " ").slice(0, 16)}
                            />

                            <FilaExpediente
                                DarkMode={DarkMode}
                                icon="medical"
                                color="#387adf"
                                label="Médico tratante"
                                value={patient.doctor}
                            />

                            <FilaExpediente
                                DarkMode={DarkMode}
                                icon="pulse"
                                color={getStatusColor(patient.status)}
                                label="Severidad"
                                value={patient.severidadTexto}
                            />

                            <FilaExpediente
                                DarkMode={DarkMode}
                                icon="flag"
                                color="#10b981"
                                label="Estado de hospitalización"
                                value={patient.estadoHospitalizacion}
                            />

                            <FilaExpediente
                                DarkMode={DarkMode}
                                icon="document-text"
                                color="#387adf"
                                label="Diagnóstico"
                                value={patient.diagnostico}
                            />

                            <FilaExpediente
                                DarkMode={DarkMode}
                                icon="clipboard"
                                color="#8b5cf6"
                                label="Historia clínica"
                                value={patient.historial}
                            />

                            {patient.total ? (
                                <FilaExpediente
                                    DarkMode={DarkMode}
                                    icon="cash"
                                    color="#10b981"
                                    label="Total"
                                    value={`$${patient.total}`}
                                />
                            ) : null}
                        </ScrollView>

                        {/* Botón fijo, fuera del scroll */}
                        <TouchableOpacity style={styles.cerrarBoton} onPress={() => setModalVisible(false)} activeOpacity={0.8}>
                            <Text style={styles.cerrarTexto}>Cerrar</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 8,
    },
    status: {
        flexDirection: "row",
        alignItems: "center",
        padding: 4,
        borderRadius: 6,
    },
    statusText: {
        color: "#fff",
        marginLeft: 4,
        fontSize: 10,
        fontWeight: "bold",
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 6,
    },
    action: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 10,
    },
    actionText: {
        marginLeft: 6,
        color: "#387adf",
        fontWeight: "bold",
    },

    // ── Modal del expediente ──────────────────────────
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.35)",
        justifyContent: "flex-end",
    },
    modalContainer: {
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 30,
        maxHeight: "75%", // deja ver que hay contenido debajo, evita tapar toda la pantalla
    },
    indicator: {
        width: 40,
        height: 5,
        borderRadius: 3,
        alignSelf: "center",
        marginBottom: 16,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 16,
    },
    filaExpediente: {
        flexDirection: "row",
        marginBottom: 14,
    },
    filaLabel: {
        fontSize: 12,
        marginBottom: 2,
    },
    filaValue: {
        fontSize: 15,
        fontWeight: "500",
    },
    cerrarBoton: {
        marginTop: 10,
        paddingVertical: 12,
        alignItems: "center",
        backgroundColor: "#387adf",
        borderRadius: 10,
    },
    cerrarTexto: {
        color: "#fff",
        fontWeight: "bold",
    },
});
