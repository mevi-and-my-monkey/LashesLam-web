import type { Metadata } from "next";
import { ProfileScreen } from "@/components/ProfileScreen";
import { IS_ADMIN } from "@/lib/site";

export const metadata: Metadata = { title: "Perfil" };

export default function ProfilePage() {
  return <ProfileScreen isAdmin={IS_ADMIN} />;
}
