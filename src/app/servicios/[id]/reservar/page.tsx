import type { Metadata } from "next";
import { BookingScreen } from "@/components/BookingScreen";
import { FreshOnVisit } from "@/components/ui";

export const metadata: Metadata = { title: "Reservar cita" };

export default function Page() {
  return (
    <FreshOnVisit>
      <BookingScreen />
    </FreshOnVisit>
  );
}
