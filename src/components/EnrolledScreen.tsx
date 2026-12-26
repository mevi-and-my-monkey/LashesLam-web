"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import { useStore } from "@/components/store";
import { EmptyText, HEADER, Loading, NotFoundNotice, OUTLINE, RoundButton, UserPhoto } from "@/components/ui";
import { getEnrolledCourses, type EnrolledCourse } from "@/lib/data";
import { errorMessage } from "@/lib/firebase";
import { reminderMail } from "@/lib/links";

/** Cursos con alumnas inscritas; al abrir uno se ven sus alumnas. */
export function EnrolledScreen() {
  const router = useRouter();
  const { isAdmin, ready, toast } = useStore();
  const [courses, setCourses] = useState<EnrolledCourse[] | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    getEnrolledCourses().then((c) => active && setCourses(c), (e) => { if (active) { toast(errorMessage(e)); setCourses([]); } });
    return () => { active = false; };
  }, [isAdmin, toast]);

  if (!ready) return <Loading className="min-h-screen" />;
  if (!isAdmin) return <NotFoundNotice text="Esta sección es solo para la administradora" />;
  const selected = courses?.find((c) => c.courseId === openId);

  return (
    <div className="pb-10">
      <header className={`${HEADER} px-4 pb-4 pt-6`}>
        <div className="mx-auto flex max-w-[820px] items-center gap-3">
          <RoundButton icon="back" label="Regresar" onClick={() => (selected ? setOpenId(null) : router.push("/perfil"))} />
          <h1 className="title text-[24px] font-bold">{selected ? selected.students[0].courseName : "Inscripciones"}</h1>
        </div>
      </header>
      <main className="mx-auto flex max-w-[820px] flex-col gap-3 p-4">
        {!courses && <Loading />}
        {courses?.length === 0 && <EmptyText>Aún no hay alumnas inscritas.</EmptyText>}
        {!selected && courses?.map((c) => (
          <button key={c.courseId} type="button" onClick={() => setOpenId(c.courseId)} className="flex items-center justify-between gap-3 rounded-3xl bg-white p-4 text-left shadow-[0_1px_5px_rgba(0,0,0,0.1)]">
            <span>
              <span className="title block text-[18px] font-bold text-rose-deep">{c.students[0].courseName}</span>
              <span className="text-[13px] text-muted">{c.students[0].date} · {c.students.length} {c.students.length === 1 ? "alumna" : "alumnas"}</span>
            </span>
            <Icon name="chevron" className="text-rose" />
          </button>
        ))}
        {selected?.students.map((s) => (
          <article key={s.requestId} className="flex flex-wrap items-center gap-3 rounded-3xl bg-white p-4 shadow-[0_1px_5px_rgba(0,0,0,0.1)]">
            <UserPhoto src={s.userPhoto} size={46} className="size-12" />
            <div className="min-w-0 flex-1">
              <h2 className="font-bold">{s.nameUser}</h2>
              <div className="break-all text-[13px] text-muted">{s.emailUser}</div>
              <div className="text-[13px] text-muted">{s.date} · {s.schedule}</div>
            </div>
            <a href={reminderMail(s)} className={`${OUTLINE} flex h-10 items-center px-4 text-[14px]`}>Enviar recordatorio</a>
          </article>
        ))}
      </main>
    </div>
  );
}
