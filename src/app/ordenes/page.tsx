import type { Metadata } from "next";
import { OrdersScreen } from "@/components/OrdersScreen";
import { getCourses } from "@/lib/catalog";
import { IS_ADMIN } from "@/lib/site";

export const metadata: Metadata = { title: "Solicitudes" };

export default async function OrdersPage() {
  return <OrdersScreen courses={await getCourses()} isAdmin={IS_ADMIN} />;
}
