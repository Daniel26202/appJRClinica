// hooks/useResumenInicio.js
import { useState, useEffect, useCallback } from "react";
import { citaService } from "../services/citaService";

// Resumen del panel de inicio (citas de hoy, atendidos y recuperados).
// El backend lo limita automaticamente al doctor si el usuario es doctor.
export function useResumenInicio({ enabled = true } = {}) {
    const [resumen, setResumen] = useState(null);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState(null);

    const cargar = useCallback(async () => {
        if (!enabled) return;

        setCargando(true);
        setError(null);
        try {
            const res = await citaService.obtenerResumen();
            setResumen(res?.data ?? null);
        } catch (err) {
            const esErrorDeRed = err.message === "Network request failed";
            setError(
                esErrorDeRed
                    ? "No se pudo conectar. Verifica tu red."
                    : err.message || "No se pudo cargar el resumen.",
            );
        } finally {
            setCargando(false);
        }
    }, [enabled]);

    useEffect(() => {
        if (!enabled) {
            setResumen(null);
            setCargando(false);
            setError(null);
            return;
        }

        cargar();
    }, [cargar, enabled]);

    return { resumen, cargando, error, recargar: cargar };
}
