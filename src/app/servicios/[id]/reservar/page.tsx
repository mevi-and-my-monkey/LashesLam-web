import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookingScreen } from "@/components/BookingScreen";
import { getServices } from "@/lib/catalog";

export const metadata: Metadata = { title: "Reservar cita" };

export async function generateStaticParams() {
  return (await getServices()).map(({ id }) => ({ id }));
}

export default async function Page({ params }: PageProps<"/servicios/[id]/reservar">) {
  const { id } = await params;
  const service = (await getServices()).find((s) => s.id === id);
  if (!service) notFound();
  return <BookingScreen service={service} />;
}
