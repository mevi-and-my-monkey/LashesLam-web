import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CourseDetail } from "@/components/CourseDetail";
import { getCourses } from "@/lib/catalog";
import { IS_ADMIN } from "@/lib/site";

export async function generateStaticParams() {
  return (await getCourses()).map(({ id }) => ({ id }));
}

async function find(id: string) {
  return (await getCourses()).find((x) => x.id === id);
}

export async function generateMetadata({ params }: PageProps<"/cursos/[id]">): Promise<Metadata> {
  const item = await find((await params).id);
  return { title: item?.title, description: item?.description };
}

export default async function Page({ params }: PageProps<"/cursos/[id]">) {
  const item = await find((await params).id);
  if (!item) notFound();
  return <CourseDetail course={item} isAdmin={IS_ADMIN} />;
}
