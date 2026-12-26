import type { Metadata } from "next";
import { LoginScreen } from "@/components/LoginScreen";
import { FreshOnVisit } from "@/components/ui";

export const metadata: Metadata = { title: "Iniciar sesión" };

export default function LoginPage() {
  return (
    <FreshOnVisit>
      <LoginScreen />
    </FreshOnVisit>
  );
}
