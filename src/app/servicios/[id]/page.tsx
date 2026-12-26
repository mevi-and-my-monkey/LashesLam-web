import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceDetail } from "@/components/ServiceDetail";
import { getServices } from "@/lib/catalog";
import { IS_ADMIN } from "@/lib/site";

export async function generateStaticParams() {
  return (await getServices()).map(({ id }) => ({ id }));
}

async function find(id: string) {
  return (await getServices()).find((x) => x.id === id);
}

export async function generateMetadata({ params }: PageProps<"/servicios/[id]">): Promise<Metadata> {
  const item = await find((await params).id);
  return { title: item?.title, description: item?.description };
}

export default async function Page({ params }: PageProps<"/servicios/[id]">) {
  const item = await find((await params).id);
  if (!item) notFound();
  return <ServiceDetail service={item} isAdmin={IS_ADMIN} />;
}
