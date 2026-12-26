import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/ProductDetail";
import { getProducts } from "@/lib/catalog";
import { IS_ADMIN } from "@/lib/site";

export async function generateStaticParams() {
  return (await getProducts()).map(({ id }) => ({ id }));
}

async function find(id: string) {
  return (await getProducts()).find((x) => x.id === id);
}

export async function generateMetadata({ params }: PageProps<"/productos/[id]">): Promise<Metadata> {
  const item = await find((await params).id);
  return { title: item?.title, description: item?.description };
}

export default async function Page({ params }: PageProps<"/productos/[id]">) {
  const item = await find((await params).id);
  if (!item) notFound();
  return <ProductDetail product={item} isAdmin={IS_ADMIN} />;
}
