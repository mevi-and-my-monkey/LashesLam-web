import type { Metadata } from "next";
import { CourseDetail } from "@/components/CourseDetail";

export const metadata: Metadata = { title: "Curso" };

export default function Page() {
  return <CourseDetail />;
}
