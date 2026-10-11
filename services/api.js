// services/api.js
import * as SecureStore from "expo-secure-store";
import { descifrarRespuesta, cifrarPeticion } from "./cifrado"; // ajusta el nombre se llama distinto
import { Alert } from "react-native";
import { irALogin } from "../navigation/navigationRef";
// URL base de tu backend PHP.
const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

// Función privada que obtiene el token guardado
async function getAuthHeaders() {
  const token = await SecureStore.getItemAsync("token_jwt_cem");
  return token ? { Authorization: `Bearer ${token}` } : {};
}
// Evita que varias pantallas muestren el aviso al mismo tiempo
let sesionExpiradaManejada = false;
export const reiniciarEstadoSesion = () => {
  sesionExpiradaManejada = false;
};
// Borra el token, manda al Login y avisa una sola vez
async function manejarSesionExpirada() {
  if (sesionExpiradaManejada) return; // varias pantallas pueden fallar a la vez
  sesionExpiradaManejada = true;
  await SecureStore.deleteItemAsync("token_jwt_cem");
  irALogin();
  Alert.alert("Sesión expirada", "Tu sesión venció. Ingresa de nuevo.");
}


export const api = {
  // GET genérica
  async get(endpoint) {
    try {
      const authHeaders = await getAuthHeaders();
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        headers: { ...authHeaders },
      });
      // CAMBIO REVISAR: si el token venció, no debe descifrar
      if (response.status === 401 && authHeaders.Authorization) {
        await manejarSesionExpirada();
        throw new Error("Sesión expirada");
      }

      const cargaCifrada = await response.json();
      const json = await descifrarRespuesta(cargaCifrada);

      if (!response.ok || json.ok === false) {
        throw new Error(json.error || `Error del servidor: ${response.status}`);
      }
      return json;
    } catch (error) {
      console.error(`[API GET ERROR] ${endpoint}:`, error);
      throw error;
    }
  },

  // POST genérica

  async post(endpoint, data) {
    try {
      const authHeaders = await getAuthHeaders();
      const dataCifrada = await cifrarPeticion(data);
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify(dataCifrada),
      });
      // CAMBIO REVISAR: si el token venció, no se debe descifrar
      if (response.status === 401 && authHeaders.Authorization) {
        await manejarSesionExpirada();
        throw new Error("Sesión expirada");
      }
      const cargaCifrada = await response.json();
      // console.log("RESPUESTA CRUDA DEL BACKEND:", JSON.stringify(cargaCifrada));

      const json = await descifrarRespuesta(cargaCifrada);
      if (!response.ok || json.ok === false) {
        throw new Error(json.error || `Error del servidor: ${response.status}`);
      }
      return json;
    } catch (error) {
      console.error(`[API POST ERROR] ${endpoint}:`, error);
      throw error;
    }
  },
};
