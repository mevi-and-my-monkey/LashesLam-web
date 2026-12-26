import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
