import type { NextConfig } from "next";

// En Firebase App Hosting las claves de la app web llegan aquí al compilar.
// En local se usan las de .env.local.
function hostedFirebaseEnv(): Record<string, string> {
  if (!process.env.FIREBASE_WEBAPP_CONFIG) return {};
  const { apiKey, appId } = JSON.parse(process.env.FIREBASE_WEBAPP_CONFIG);
  return {
    ...(apiKey && { NEXT_PUBLIC_FIREBASE_API_KEY: apiKey }),
    ...(appId && { NEXT_PUBLIC_FIREBASE_APP_ID: appId }),
  };
}

const nextConfig: NextConfig = {
  env: hostedFirebaseEnv(),
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "firebasestorage.googleapis.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" }, // fotos de cuentas de Google
    ],
  },
  // Direcciones de la primera versión del sitio
  async redirects() {
    return [
      { source: "/cursos", destination: "/", permanent: false },
      { source: "/tienda", destination: "/productos", permanent: false },
      { source: "/reservar", destination: "/servicios", permanent: false },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
