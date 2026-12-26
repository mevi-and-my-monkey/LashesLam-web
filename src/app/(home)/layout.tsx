import { HomeHeader } from "@/components/HomeHeader";
import { AdminAddButton } from "@/components/AdminAddButton";
import { BottomNav } from "@/components/ui";

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="pb-[130px]">
      <HomeHeader />
      <main className="mx-auto max-w-[1180px]">{children}</main>
      <AdminAddButton />
      <BottomNav current="home" />
    </div>
  );
}
