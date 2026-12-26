import type { Metadata } from "next";
import { FavoritesScreen } from "@/components/FavoritesScreen";

export const metadata: Metadata = { title: "Favoritos" };

export default function Page() {
  return <FavoritesScreen />;
}
