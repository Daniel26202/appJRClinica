import { useState, useEffect, useCallback } from "react";
import { perfilService } from "../services/perfilService";

export function usePerfil() {
    const [perfil, setPerfil] = useState(null);
    const [cargando, setCargando] = useState(false); // loader de pantalla completa (solo 1ra carga)
    const [refrescando, setRefrescando] = useState(false); // loader del gesto de recarga (pull-to-refresh)
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState(null);

    // silencioso = true -> no muestra el loader de pantalla completa (se usa en el pull-to-refresh)
    const cargar = useCallback(async ({ silencioso = false } = {}) => {
        if (!silencioso) setCargando(true);
        setError(null);
        try {
            const res = await perfilService.obtener();
            if (res.ok) setPerfil(res.data);
            else throw new Error(res.error);
        } catch (err) {
            setError("No se pudo cargar el perfil. " + err);
        } finally {
            setCargando(false);
        }
    }, []);

    // lo que usa el gesto de recarga (RefreshControl)
    const onPullToRefresh = useCallback(async () => {
        setRefrescando(true);
        await cargar({ silencioso: true });
        setRefrescando(false);
    }, [cargar]);

    // envía los datos editados (y la foto nueva, si hay) al backend
    const actualizarPerfil = async (datos) => {
        setGuardando(true);
        try {
            const res = await perfilService.actualizar(datos);
            if (res.ok) {
                // actualizamos el perfil local sin tener que recargar todo del servidor otra vez;
                // "imagen" solo cambia si el backend devolvió un nombre nuevo, si no se deja el que ya había
                setPerfil((prev) => ({ ...prev, ...datos, imagen: res.imagen ?? prev.imagen }));
                return { ok: true };
            }
            return { ok: false, error: res.error };
        } catch (err) {
            return { ok: false, error: err.message || "No se pudo actualizar el perfil." };
        } finally {
            setGuardando(false);
        }
    };
    // carga el perfil automáticamente apenas se monta la pantalla
    useEffect(() => {
        cargar();
    }, [cargar]);

    return {
        perfil,
        cargando,
        refrescando,
        guardando,
        error,
        recargar: () => cargar({ silencioso: true }),
        onPullToRefresh,
        actualizarPerfil,
    };
}
