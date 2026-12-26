import type { Metadata } from "next";
import { AdminForm } from "@/components/AdminForm";
import { FreshOnVisit } from "@/components/ui";

export const metadata: Metadata = { title: "Editar catálogo" };

export default function Page() {
  return (
    <FreshOnVisit>
      <AdminForm />
    </FreshOnVisit>
  );
}
