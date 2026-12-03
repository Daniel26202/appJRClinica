// Hace que la app solo acepte el certificado de su propio servidor, aunque
// el teléfono tenga instalada otra CA. Sin esto, alguien en la misma red
// podría interceptar el token JWT y los datos clínicos.
import {
  initializeSslPinning,
  isSslPinningAvailable,
} from "react-native-ssl-public-key-pinning";

// Hashes SHA-256 (base64) de la llave pública (SPKI) del servidor.
// Se pinea la llave y no el certificado completo porque el certificado se
// renueva cada pocos meses y el pin dejaría de coincidir.
// Se usan los niveles de CA (intermedio + raíz) para que la renovación
// automática de 90 días de Let's Encrypt no corte la conexión de la app.
// Revisar antes de sep 2028, cuando vence el intermedio YR1.
const HASHES = [
  "LoMHBotttiDko50Gi13uXW71eIy7LAttI+rYT8wXF4w=", // intermedio YR1 (vence sep 2028)
  "fk6IOKit1ild5647BH06ujSIq5XbCgqlbYl6ANhhi88=", // raíz Root YR (respaldo, vence sep 2032)
];

function obtenerHost() {
  const url = process.env.EXPO_PUBLIC_API_URL || "";
  const coincidencia = url.match(/^https?:\/\/([^/:]+)/i);
  return coincidencia ? coincidencia[1] : null;
}

export async function activarPinning() {
  if (!isSslPinningAvailable()) return;

  const host = obtenerHost();

  // Sin host o sin los dos hashes no se activa. Es a propósito: evita dejar
  // la app sin conexión si todavía no se configuró el pinning.
  if (!host || HASHES.filter(Boolean).length < 2) {
    console.warn("[SSL Pinning] Inactivo: faltan hashes o URL de la API.");
    return;
  }

  // Si el pin no coincide, initializeSslPinning falla y la app no conecta.
  await initializeSslPinning({
    [host]: {
      publicKeyHashes: HASHES,
    },
  });
}
