import type { Course, Product, Service } from "@/lib/catalog";
import { waLink } from "@/lib/site";
import { PhotoPlaceholder, WhatsAppButton } from "@/components/ui";

export function ServiceCard({ service }: { service: Service }) {
  return (
    <article className="flex flex-col gap-3 rounded-[18px] border border-line bg-white p-6">
      <PhotoPlaceholder tone={service.tone} label="foto del servicio" className="aspect-[16/10] w-full rounded-xl" />
      <h3 className="text-[19px] font-bold text-ink">{service.name}</h3>
      <p className="text-sm leading-relaxed text-muted">{service.desc}</p>
      <div className="mt-1.5 flex items-center justify-between">
        <span className="text-lg font-extrabold text-rose">{service.price}</span>
        <span className="text-[13px] text-muted">{service.duration}</span>
      </div>
      <WhatsAppButton
        href={waLink(`Hola, quiero reservar: ${service.name} (${service.price})`)}
        className="mt-1.5 bg-ink p-3 text-sm text-white"
      >
        Reservar por WhatsApp
      </WhatsAppButton>
    </article>
  );
}

/** Tarjeta compacta usada en la página de inicio. */
export function CourseTeaser({ course }: { course: Course }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-line bg-white">
      <PhotoPlaceholder tone={course.tone} label="portada del curso" className="aspect-video" />
      <div className="p-5">
        <h3 className="mb-1.5 text-lg font-bold text-ink">{course.name}</h3>
        <p className="text-sm text-muted">{course.meta}</p>
      </div>
    </article>
  );
}

export function CourseCard({ course }: { course: Course }) {
  return (
    <article className="overflow-hidden rounded-[20px] border border-line bg-white">
      <PhotoPlaceholder tone={course.tone} label="portada del curso" className="aspect-video" />
      <div className="p-6">
        <h3 className="mb-2 text-[21px] font-bold text-ink">{course.name}</h3>
        <p className="mb-4 text-sm leading-relaxed text-muted">{course.desc}</p>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <span className="text-lg font-extrabold text-plum">{course.price}</span>
          <span className="text-[13px] text-muted">{course.meta}</span>
        </div>
        <WhatsAppButton
          href={waLink(`Hola, quiero inscribirme al curso: ${course.name} (${course.price})`)}
          className="block bg-plum p-3 text-sm text-white"
        >
          Inscribirme por WhatsApp
        </WhatsAppButton>
      </div>
    </article>
  );
}

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white">
      <PhotoPlaceholder tone={product.tone} label="foto del producto" className="aspect-square" />
      <div className="flex flex-1 flex-col gap-2 p-[18px]">
        <h3 className="text-base font-bold text-ink">{product.name}</h3>
        <p className="flex-1 text-[13px] text-muted">{product.desc}</p>
        <span className="mt-1 text-base font-extrabold text-rose">{product.price}</span>
        <WhatsAppButton
          href={waLink(`Hola, quiero pedir: ${product.name} (${product.price})`)}
          className="border-[1.5px] border-ink p-2.5 text-[13px] text-ink"
        >
          Pedir por WhatsApp
        </WhatsAppButton>
      </div>
    </article>
  );
}
