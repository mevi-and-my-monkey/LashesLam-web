import type { Metadata } from "next";
import { getServices } from "@/lib/catalog";
import { ServiceCard } from "@/components/cards";
import { PageHeader, Section } from "@/components/ui";

export const metadata: Metadata = { title: "Servicios" };

export default async function ServiciosPage() {
  const services = await getServices();
  return (
    <Section>
      <PageHeader
        eyebrow="Reserva tu cita"
        title="Servicios disponibles"
        subtitle="Elige el servicio y agenda directamente por WhatsApp."
      />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-6">
        {services.map((s) => (
          <ServiceCard key={s.id} service={s} />
        ))}
      </div>
    </Section>
  );
}
