import type { Metadata } from "next";
import { EnrolledScreen } from "@/components/EnrolledScreen";
import { FreshOnVisit } from "@/components/ui";

export const metadata: Metadata = { title: "Inscripciones" };

export default function Page() {
  return (
    <FreshOnVisit>
      <EnrolledScreen />
    </FreshOnVisit>
  );
}
