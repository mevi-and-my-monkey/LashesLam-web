import type { Metadata } from "next";
import { FavoritesScreen } from "@/components/FavoritesScreen";
import { getCourses, getProducts, getServices } from "@/lib/catalog";
import { money, moneyShort } from "@/lib/format";
import { IS_ADMIN } from "@/lib/site";

export const metadata: Metadata = { title: "Favoritos" };

export default async function FavoritesPage() {
  const [courses, products, services] = await Promise.all([getCourses(), getProducts(), getServices()]);
  return (
    <FavoritesScreen
      isAdmin={IS_ADMIN}
      groups={[
        { key: "cursos", label: "Cursos", items: courses.map((c) => ({ id: c.id, title: c.title, sub: `${c.date} · ${c.location}`, price: moneyShort(c.cost), tone: c.tone })) },
        { key: "productos", label: "Productos", items: products.map((p) => ({ id: p.id, title: p.title, sub: p.category, price: money(p.price), tone: p.tone })) },
        { key: "servicios", label: "Servicios", items: services.map((s) => ({ id: s.id, title: s.title, sub: s.subtitle, price: moneyShort(s.price), tone: s.tone })) },
      ]}
    />
  );
}
