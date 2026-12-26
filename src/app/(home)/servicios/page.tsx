import type { Metadata } from "next";
import { ServiceList } from "@/components/ServiceList";

export const metadata: Metadata = { title: "Servicios" };

export default function Page() {
  return <ServiceList />;
}
