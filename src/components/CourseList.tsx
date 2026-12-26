"use client";

import Link from "next/link";
import { isUpcoming, useStore } from "@/components/store";
import { EmptyText, FavoriteButton, Loading, Photo } from "@/components/ui";
import { dmyToIso, moneyShort } from "@/lib/format";

export function CourseList() {
  const { courses } = useStore();
  const upcoming = courses?.filter(isUpcoming).sort((a, b) => dmyToIso(a.date).localeCompare(dmyToIso(b.date)));
  return (
    <>
      <div className="flex items-center justify-between px-4 pb-1 pt-3">
        <h2 className="title text-[24px] text-page-text">Cursos disponibles</h2>
        <Link href="/buscar" className="p-2 text-[14px] font-bold text-rose-deep">Ver todos</Link>
      </div>
      {!upcoming && <Loading />}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,440px),1fr))] gap-x-2">
        {upcoming?.length === 0 && <EmptyText>Muy pronto habrá nuevos cursos.</EmptyText>}
        {upcoming?.map((c) => (
          <article key={c.id} className="relative isolate mx-4 my-2 flex h-[180px] overflow-hidden rounded-3xl bg-white shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
            <Photo src={c.image} sizes="240px" className="h-full w-[40%] rounded-3xl" />
            <FavoriteButton id={c.id} type="COURSE" variant="course" className="absolute left-2 top-2 z-10" />
            <div className="flex min-w-0 flex-1 flex-col gap-1.5 p-4">
              <h3 className="title line-clamp-2 shrink-0 text-[22px] font-bold uppercase leading-[1.05] text-rose-deep">
                {/* El enlace cubre toda la tarjeta */}
                <Link href={`/cursos/${c.id}`} className="after:absolute after:inset-0">{c.title}</Link>
              </h3>
              <div className="text-[16px] font-black text-black">{moneyShort(c.cost)}</div>
              <div className="truncate text-[12px] font-medium text-black">Fecha: {c.date} - {c.start}</div>
              <span className="mt-auto flex min-h-10 w-full items-center justify-center rounded-xl bg-coral text-[14px] font-bold text-white">Reservar</span>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
