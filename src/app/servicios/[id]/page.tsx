import type { Metadata } from "next";
import { ServiceDetail } from "@/components/ServiceDetail";

export const metadata: Metadata = { title: "Servicio" };

export default function Page() {
  return <ServiceDetail />;
}
