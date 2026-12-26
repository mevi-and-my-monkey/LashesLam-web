import { getApp, getApps, initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore, type Firestore } from "firebase/firestore";
import { connectStorageEmulator, getStorage, type FirebaseStorage } from "firebase/storage";

// Claves públicas de la app web (no son secretas: la seguridad la dan las reglas de Firebase).
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "lasheslam-ed6cf.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "lasheslam-ed6cf",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? "lasheslam-ed6cf.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_SENDER_ID ?? "818775184063",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const isConfigured = Boolean(config.apiKey && config.appId);

/** Emuladores locales, para probar sin tocar los datos reales. */
export const USE_EMULATORS = process.env.NEXT_PUBLIC_FIREBASE_EMULATORS === "true";

type Services = { auth: Auth; db: Firestore; storage: FirebaseStorage };
let services: Services | null = null;

/** Se llama solo en el navegador (efectos y eventos), nunca al renderizar en el servidor. */
export function firebase(): Services {
  if (services) return services;
  if (!isConfigured) throw new Error("Falta la configuración de Firebase");
  const app = getApps().length ? getApp() : initializeApp(config);
  services = { auth: getAuth(app), db: getFirestore(app), storage: getStorage(app) };
  if (USE_EMULATORS) {
    connectAuthEmulator(services.auth, "http://127.0.0.1:9099", { disableWarnings: true });
    connectFirestoreEmulator(services.db, "127.0.0.1", 8080);
    connectStorageEmulator(services.storage, "127.0.0.1", 9199);
  }
  return services;
}

const MESSAGES: Record<string, string> = {
  "auth/invalid-credential": "Correo o contraseña incorrectos",
  "auth/wrong-password": "Correo o contraseña incorrectos",
  "auth/user-not-found": "Correo o contraseña incorrectos",
  "auth/invalid-email": "Correo inválido",
  "auth/email-already-in-use": "Ese correo ya tiene una cuenta. Inicia sesión.",
  "auth/too-many-requests": "Demasiados intentos. Espera un momento.",
  "auth/network-request-failed": "Sin conexión a internet",
  "auth/popup-blocked": "El navegador bloqueó la ventana de Google. Permítela e intenta de nuevo.",
  "auth/unauthorized-domain": "Este dominio no está autorizado en Firebase Authentication",
  "permission-denied": "No tienes permiso para hacer esto",
  "storage/unauthorized": "No tienes permiso para subir esta imagen",
  unavailable: "Sin conexión a internet",
};

/** Error con un mensaje escrito para mostrarse tal cual. */
export class AppError extends Error {}

export function errorMessage(error: unknown, fallback = "Ocurrió un error. Intenta de nuevo.") {
  if (error instanceof AppError) return error.message;
  const code = (error as { code?: string })?.code ?? "";
  if (!MESSAGES[code]) console.error(error);
  return MESSAGES[code] ?? fallback;
}
