import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    ActivityIndicator,
    Image,
    TouchableOpacity,
    Alert,
    RefreshControl,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useTheme } from "../hooks/useTheme";
import { usePerfil } from "../hooks/usePerfil";
import { Input } from "../components/Input";
import { SubmitButton } from "../components/SubmitButton";

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

export const Profile = () => {
    const { theme } = useTheme();
    const { perfil, cargando, refrescando, guardando, actualizarPerfil, onPullToRefresh } = usePerfil();

    const [editando, setEditando] = useState(false); // true = mostrando inputs en vez de los infoCard
    const [form, setForm] = useState(null);
    const [imagenNueva, setImagenNueva] = useState(null);

    // cada vez que llega/cambia el perfil del backend, llenamos el formulario con esos datos
    useEffect(() => {
        if (perfil) {
            setForm({
                usuario: perfil.usuario ?? "",
                correo: perfil.correo ?? "",
                cedula: perfil.cedula ?? "",
                nombre: perfil.nombre ?? "",
                apellido: perfil.apellido ?? "",
                telefono: perfil.telefono ?? "",
            });
        }
    }, [perfil]);

    // decide qué foto mostrar: si el usuario ya eligió una nueva (aún sin guardar), esa;
    // si no, la que ya está guardada en el servidor; si no hay ninguna, null (se muestra el círculo vacío)
    const fotoUri = imagenNueva
        ? imagenNueva.uri
        : perfil?.imagen
          ? `${BASE_URL}src/assets/images/img_ingresadas_por_usuarios/usuarios/${perfil.id_usuario}_${perfil.imagen}`
          : null;

    // abre la galería del teléfono y guarda la foto elegida en memoria (todavía no se sube a ningún lado)
    const elegirFoto = async () => {
        // sin este permiso, iOS/Android no deja acceder a la galería
        const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permiso.granted) {
            Alert.alert("Permiso requerido", "Necesitamos acceso a tus fotos para cambiar la imagen de perfil.");
            return;
        }
        const resultado = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images, // solo fotos, no videos
            allowsEditing: true,
            aspect: [1, 1], // fuerza recorte cuadrado (para que quede bien en el círculo de perfil)
            quality: 0.6, // comprime la imagen para no mandar archivos pesados al backend
            base64: true, // pide el contenido ya codificado en base64, listo para mandar al backend
        });
        if (!resultado.canceled) {
            const asset = resultado.assets[0];
            // saca la extensión del archivo (jpg/png) para mandársela al backend junto con el base64
            const extension = (asset.fileName?.split(".").pop() || asset.uri.split(".").pop() || "jpg").toLowerCase();
            setImagenNueva({ uri: asset.uri, base64: asset.base64, extension: extension === "jpeg" ? "jpg" : extension });
        }
    };

    const guardar = async () => {
        const datos = { ...form };
        // solo agregamos la imagen al payload si el usuario realmente cambió la foto;
        // si no, el backend sabe que debe dejar la foto actual tal cual
        if (imagenNueva) {
            datos.imagen_base64 = imagenNueva.base64;
            datos.imagen_extension = imagenNueva.extension;
        }
        const res = await actualizarPerfil(datos);
        if (res.ok) {
            setImagenNueva(null); //ya se subió, limpiamos el estado temporal
            setEditando(false);
            Alert.alert("Listo", "Tu perfil fue actualizado.");
        } else {
            Alert.alert("Error", res.error || "No se pudo actualizar el perfil.");
        }
    };

    return (
        <ScrollView
            style={theme.container}
            refreshControl={
                <RefreshControl refreshing={refrescando} onRefresh={onPullToRefresh} colors={["#387adf"]} tintColor="#387adf" />
            }
        >
            <View style={styles.content}>
                <Text style={styles.title}>Perfil de Usuario</Text>

                {cargando ? (
                    <ActivityIndicator color="#387adf" style={{ marginVertical: 20 }} />
                ) : perfil && form ? (
                    <>
                        <TouchableOpacity onPress={editando ? elegirFoto : undefined} style={styles.fotoWrapper}>
                            {fotoUri ? (
                                <Image source={{ uri: fotoUri }} style={styles.foto} />
                            ) : (
                                <View style={[styles.foto, styles.fotoVacia]} />
                            )}
                            {editando && <Text style={styles.cambiarFotoTexto}>Cambiar foto</Text>}
                        </TouchableOpacity>

                        {/* Información Personal */}
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Información Personal</Text>

                            {editando ? (
                                <>
                                    <Input
                                        value={form.nombre}
                                        onChangeText={(v) => setForm({ ...form, nombre: v })}
                                        placeholder="Nombre"
                                    />
                                    <Input
                                        value={form.apellido}
                                        onChangeText={(v) => setForm({ ...form, apellido: v })}
                                        placeholder="Apellido"
                                    />
                                    <Input
                                        value={form.cedula}
                                        onChangeText={(v) => setForm({ ...form, cedula: v })}
                                        placeholder="Cédula"
                                    />
                                    <Input
                                        value={form.telefono}
                                        onChangeText={(v) => setForm({ ...form, telefono: v })}
                                        placeholder="Teléfono"
                                    />
                                    <Input
                                        value={form.correo}
                                        onChangeText={(v) => setForm({ ...form, correo: v })}
                                        placeholder="Correo"
                                    />
                                    <Input
                                        value={form.usuario}
                                        onChangeText={(v) => setForm({ ...form, usuario: v })}
                                        placeholder="Usuario"
                                    />
                                </>
                            ) : (
                                <>
                                    <View style={theme.infoCard}>
                                        <Text style={theme.label}>Nombre completo:</Text>
                                        <Text style={theme.value}>
                                            {" "}
                                            {perfil.nombre} {perfil.apellido}
                                        </Text>
                                    </View>

                                    <View style={theme.infoCard}>
                                        <Text style={theme.label}>Cédula:</Text>
                                        <Text style={theme.value}>
                                            {perfil.nacionalidad}-{perfil.cedula}
                                        </Text>
                                    </View>

                                    <View style={theme.infoCard}>
                                        <Text style={theme.label}>Email:</Text>
                                        <Text style={theme.value}> {perfil.correo}</Text>
                                    </View>

                                    <View style={theme.infoCard}>
                                        <Text style={theme.label}>Teléfono:</Text>
                                        <Text style={theme.value}> {perfil.telefono}</Text>
                                    </View>
                                </>
                            )}
                        </View>

                        {/* Información Profesional: solo lectura, no se toca desde esta pantalla (depende del rol) */}
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Información Profesional</Text>

                            <View style={theme.infoCard}>
                                <Text style={theme.label}>{perfil.especialidad ? "Especialidad:" : "Categoría:"}</Text>
                                <Text style={theme.value}>{perfil.especialidad ?? perfil.tipodecategoria ?? "Personal"}</Text>
                            </View>
                        </View>

                        {/* Botones de acción: cambian según si estamos editando o no */}
                        {editando ? (
                            <>
                                <SubmitButton
                                    title={guardando ? "Guardando..." : "Guardar cambios"}
                                    onPress={guardar}
                                    disabled={guardando}
                                />
                                <TouchableOpacity
                                    onPress={() => {
                                        setEditando(false);
                                        setImagenNueva(null);
                                    }}
                                >
                                    <Text style={{ textAlign: "center", marginTop: 10 }}>Cancelar</Text>
                                </TouchableOpacity>
                            </>
                        ) : (
                            <SubmitButton title="Editar perfil" onPress={() => setEditando(true)} />
                        )}
                    </>
                ) : (
                    <Text style={styles.sinDatos}>No se pudo cargar el perfil</Text>
                )}
            </View>
        </ScrollView>
    );
};

function ProfileRow({ icon, label, value, theme }) {
    return (
        <View style={styles.profileRow}>
            <Ionicons name={icon} size={18} color="#387adf" />
            <View style={{ marginLeft: 10, flex: 1 }}>
                <Text style={styles.profileRowLabel}>{label}</Text>
                <Text style={[styles.profileRowValue, theme.colorText]}>{value ?? "—"}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    content: {
        padding: 16,
    },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#387adf",
        marginBottom: 20,
        textAlign: "center",
    },
    section: {
        marginBottom: 25,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#387adf",
        marginBottom: 15,
        paddingLeft: 5,
    },

    statsContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 10,
    },

    statNumber: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#387adf",
        marginBottom: 5,
    },

    //  Foto de perfil
    fotoWrapper: {
        alignItems: "center",
        marginBottom: 20,
    },
    foto: {
        width: 110,
        height: 110,
        borderRadius: 55,
    },
    fotoVacia: { backgroundColor: "#cbd5e1" }, // círculo gris cuando el usuario no tiene foto todavía
    cambiarFotoTexto: {
        marginTop: 6,
        color: "#387adf",
        fontWeight: "600",
    },
});
