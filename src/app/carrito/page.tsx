import type { Metadata } from "next";
import { CartScreen } from "@/components/CartScreen";
import { getProducts } from "@/lib/catalog";
import { IS_ADMIN } from "@/lib/site";

export const metadata: Metadata = { title: "Mi carrito" };

export default async function CartPage() {
  return <CartScreen products={await getProducts()} isAdmin={IS_ADMIN} />;
}
