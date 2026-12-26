import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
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
