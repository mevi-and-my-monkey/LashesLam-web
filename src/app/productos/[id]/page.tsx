import type { Metadata } from "next";
import { ProductDetail } from "@/components/ProductDetail";

export const metadata: Metadata = { title: "Producto" };

export default function Page() {
  return <ProductDetail />;
}
