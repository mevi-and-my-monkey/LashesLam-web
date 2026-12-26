import type { Metadata } from "next";
import { ProductList } from "@/components/ProductList";
import { getProducts } from "@/lib/catalog";

export const metadata: Metadata = { title: "Productos" };

export default async function ProductsPage() {
  return <ProductList products={await getProducts()} />;
}
