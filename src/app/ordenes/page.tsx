import type { Metadata } from "next";
import { OrdersScreen } from "@/components/OrdersScreen";

export const metadata: Metadata = { title: "Solicitudes" };

export default function Page() {
  return <OrdersScreen />;
}
