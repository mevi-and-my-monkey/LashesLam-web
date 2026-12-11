import type { Metadata } from "next";
import { getServices } from "@/lib/catalog";
import { BookingForm } from "@/components/BookingForm";
import { PageHeader, Section } from "@/components/ui";

export const metadata: Metadata = { title: "Reservar cita" };

export default async function ReservarPage() {
  const services = await getServices();
  return (
    <Section narrow>
      <PageHeader eyebrow="Agenda tu cita" title="Reservar cita" />
      <BookingForm services={services.map((s) => ({ id: s.id, name: s.name }))} />
    </Section>
  );
}
