import type { Metadata } from "next";
import { getProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/cards";
import { PageHeader, Section } from "@/components/ui";

export const metadata: Metadata = { title: "Tienda" };

export default async function TiendaPage() {
  const products = await getProducts();
  return (
    <Section>
      <PageHeader
        eyebrow="Boutique LashesLam"
        title="Tienda de productos"
        subtitle="Productos profesionales, listos para pedir por WhatsApp."
      />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-[22px]">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </Section>
  );
}
