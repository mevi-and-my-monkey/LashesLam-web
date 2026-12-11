import Link from "next/link";
import { getCourses } from "@/lib/catalog";
import { waLink } from "@/lib/site";
import { CourseTeaser } from "@/components/cards";
import { WhatsAppButton } from "@/components/ui";

const FEATURES = [
  { title: "Extensiones & Cejas", text: "Servicios personalizados para cada mirada.", color: "bg-[#faccce]" },
  { title: "Cursos certificados", text: "Aprende de la mano de Laura Mejía.", color: "bg-[#e9d9f0]" },
  { title: "Boutique profesional", text: "Productos de la más alta calidad.", color: "bg-[#f6e2c9]" },
];

export default async function HomePage() {
  const featuredCourses = (await getCourses()).slice(0, 3);
  const bookingHref = waLink("Hola, quiero reservar una cita en LashesLam");

  return (
    <>
      {/* Hero */}
      <section className="mx-auto grid w-full max-w-[1320px] items-center gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.14em] text-gold">
            Estudio de belleza · By Laura Mejía
          </p>
          <h1 className="mb-6 font-serif text-[clamp(36px,5vw,64px)] font-semibold italic leading-[1.08] text-ink">
            Pestañas y cejas que enamoran a primera vista
          </h1>
          <p className="mb-8 max-w-[480px] text-[17px] leading-[1.7] text-body">
            Extensiones de pestañas, diseño de cejas, cursos de capacitación y productos profesionales — todo en
            un solo lugar.
          </p>
          <div className="flex flex-wrap gap-4">
            <WhatsAppButton href={bookingHref} className="bg-rose px-8 py-4 text-[15px] text-white">
              Reservar por WhatsApp
            </WhatsAppButton>
            <Link
              href="/servicios"
              className="rounded-full border-[1.5px] border-gold px-8 py-4 text-[15px] font-bold text-gold-dark transition-colors hover:bg-gold/10"
            >
              Ver servicios
            </Link>
          </div>
        </div>
        <div className="flex aspect-[4/5] w-full items-center justify-center rounded-3xl bg-[repeating-linear-gradient(135deg,#f6dede,#f6dede_12px,#f1cfd0_12px,#f1cfd0_24px)] p-5 text-center font-mono text-[13px] text-[#9c6a6a]">
          foto — clienta con extensiones de pestañas
        </div>
      </section>

      {/* Features */}
      <section className="bg-white px-5 pb-16 pt-6 sm:px-8">
        <div className="mx-auto grid max-w-[1320px] gap-6 sm:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="flex flex-col items-center gap-2.5 p-5 text-center">
              <div className={`size-[52px] rounded-full ${f.color}`} />
              <h3 className="text-[17px] font-bold text-ink">{f.title}</h3>
              <p className="max-w-[260px] text-sm text-muted">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Cursos destacados */}
      <section className="px-5 py-14 sm:px-8">
        <div className="mx-auto max-w-[1320px]">
          <div className="mb-8 flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="font-serif text-4xl font-semibold italic text-ink">Cursos disponibles</h2>
            <Link href="/cursos" className="text-sm font-bold text-gold hover:text-gold-dark">
              Ver todos →
            </Link>
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-6">
            {featuredCourses.map((course) => (
              <CourseTeaser key={course.id} course={course} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-linear-135 from-rose to-rose-dark px-5 py-14 text-center sm:px-8">
        <h2 className="mb-4 font-serif text-[clamp(28px,3.4vw,42px)] font-semibold italic text-white">
          ¿Lista para tu próxima cita?
        </h2>
        <p className="mb-7 text-base text-rose-light">Agenda en segundos, te confirmamos por WhatsApp.</p>
        <WhatsAppButton href={bookingHref} className="inline-block bg-white px-9 py-4 text-[15px] font-extrabold text-rose">
          Reservar ahora
        </WhatsAppButton>
      </section>
    </>
  );
}
