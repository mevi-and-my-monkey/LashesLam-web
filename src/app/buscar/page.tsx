import type { Metadata } from "next";
import { SearchScreen, type SearchItem } from "@/components/SearchScreen";
import { getCourses, getProducts, getServices } from "@/lib/catalog";
import { money, moneyShort } from "@/lib/format";

export const metadata: Metadata = { title: "Buscar" };

export default async function SearchPage() {
  const [courses, products, services] = await Promise.all([getCourses(), getProducts(), getServices()]);
  const items: SearchItem[] = [
    ...courses.map((c) => ({ href: `/cursos/${c.id}`, kind: "Curso", title: c.title, price: moneyShort(c.cost), tone: c.tone })),
    ...products.map((p) => ({ href: `/productos/${p.id}`, kind: "Producto", title: p.title, price: money(p.price), tone: p.tone })),
    ...services.map((s) => ({ href: `/servicios/${s.id}`, kind: "Servicio", title: s.title, price: moneyShort(s.price), tone: s.tone })),
  ];
  return <SearchScreen items={items} />;
}
