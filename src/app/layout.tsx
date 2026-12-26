import type { Metadata } from "next";
import { Cormorant_Garamond, Roboto } from "next/font/google";
import { StoreProvider } from "@/components/store";
import "./globals.css";

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: {
    default: "LashesLam · Estudio de belleza by Laura Mejía",
    template: "%s · LashesLam",
  },
  description:
    "Cursos, productos profesionales y citas de pestañas y cejas con Laura Mejía — todo en un solo lugar.",
  icons: { icon: "/assets/logo_app.webp" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${roboto.variable} ${cormorant.variable} antialiased`}>
      <body className="font-sans">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
