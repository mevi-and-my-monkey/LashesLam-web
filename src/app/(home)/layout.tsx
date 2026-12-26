import { HomeHeader } from "@/components/HomeHeader";
import { AdminAddButton } from "@/components/AdminAddButton";
import { BottomNav } from "@/components/ui";
import { IS_ADMIN } from "@/lib/site";

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="pb-[130px]">
      <HomeHeader isAdmin={IS_ADMIN} />
      <main className="mx-auto max-w-[1180px]">{children}</main>
      {IS_ADMIN && <AdminAddButton />}
      <BottomNav current="home" isAdmin={IS_ADMIN} />
    </div>
  );
}
