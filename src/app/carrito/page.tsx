import type { Metadata } from "next";
import { CartScreen } from "@/components/CartScreen";
import { FreshOnVisit } from "@/components/ui";

export const metadata: Metadata = { title: "Mi carrito" };

export default function Page() {
  return (
    <FreshOnVisit>
      <CartScreen />
    </FreshOnVisit>
  );
}
