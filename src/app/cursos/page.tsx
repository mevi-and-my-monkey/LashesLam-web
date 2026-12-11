import type { Metadata } from "next";
import { getCourses } from "@/lib/catalog";
import { CourseCard } from "@/components/cards";
import { PageHeader, Section } from "@/components/ui";

export const metadata: Metadata = { title: "Cursos" };

export default async function CursosPage() {
  const courses = await getCourses();
  return (
    <Section>
      <PageHeader
        eyebrow="Formación profesional"
        title="Cursos y capacitaciones"
        subtitle="Certifícate con Laura Mejía y lleva tu técnica al siguiente nivel."
      />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-7">
        {courses.map((c) => (
          <CourseCard key={c.id} course={c} />
        ))}
      </div>
    </Section>
  );
}
