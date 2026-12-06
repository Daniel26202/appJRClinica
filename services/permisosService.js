// services/permisosService.js
import { api } from "./api";

export const permisosService = {
    // Mismos permisos por rol que usa la web (ModeloPermisos).
    obtener: async () => {
        return await api.get("Permisos/permisosApk");
    },
};
