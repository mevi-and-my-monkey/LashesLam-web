import type { Metadata } from "next";
import { ServiceList } from "@/components/ServiceList";
import { getServices } from "@/lib/catalog";

export const metadata: Metadata = { title: "Servicios" };

export default async function ServicesPage() {
  return <ServiceList services={await getServices()} />;
}
