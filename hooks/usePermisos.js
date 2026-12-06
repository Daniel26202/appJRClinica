// hooks/usePermisos.js
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { permisosService } from "../services/permisosService";

const PermisosContext = createContext(null);

// Respaldo cuando no se pudieron cargar los permisos. La app móvil solo
// consulta datos (los endpoints Apk con módulo son de lectura), así que
// únicamente se declara "consultar"; cualquier otro permiso queda denegado.
const SIN_PERMISOS = { consultar: [] };

export function PermisosProvider({ children }) {
    const [modulos, setModulos] = useState(null);
    const [usuario, setUsuario] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    const recargar = useCallback(async () => {
        setCargando(true);
        setError(null);
        try {
            const res = await permisosService.obtener();
            setModulos(res?.modulos ?? SIN_PERMISOS);
            setUsuario(res?.usuario ?? null);
        } catch (err) {
            setError(err.message || "No se pudieron cargar los permisos.");
            setModulos(SIN_PERMISOS);
            setUsuario(null);
        } finally {
            setCargando(false);
        }
    }, []);

    useEffect(() => {
        recargar();
    }, [recargar]);

    // Mismo criterio que el menú web: módulo + permiso.
    const puede = useCallback(
        (modulo, permiso = "consultar") => {
            if (!modulos) return false;
            return (modulos[permiso] ?? []).includes(modulo);
        },
        [modulos]
    );

    // El backend marca es_doctor con el mismo criterio que la web
    // (personal con especialidad asignada).
    const esDoctor = usuario?.es_doctor === true;

    return (
        <PermisosContext.Provider
            value={{ modulos, usuario, esDoctor, cargando, error, puede, recargar }}
        >
            {children}
        </PermisosContext.Provider>
    );
}

export function usePermisos() {
    const contexto = useContext(PermisosContext);
    if (!contexto) {
        throw new Error("usePermisos debe usarse dentro de PermisosProvider");
    }
    return contexto;
}
