"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { Icon, type IconName } from "@/components/icons";
import { isUpcoming, useStore } from "@/components/store";
import { ConfirmDialog, FavoriteButton, Loading, MoreInfo, NotFoundNotice, Photo, RoundButton, useGoBack } from "@/components/ui";
import { deleteItem, requestCourse } from "@/lib/data";
import { errorMessage } from "@/lib/firebase";
import { longDate, moneyShort } from "@/lib/format";
import { calendarLink, courseMessage, mapsLink, waLink } from "@/lib/links";
import type { Course } from "@/lib/types";

const SHADOW = "shadow-[0_2px_6px_rgba(0,0,0,0.2)]";

function duration(start: string, end: string) {
  const minutes = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
  };
  const diff = minutes(end) - minutes(start);
  if (!(diff > 0)) return "";
  return `${Math.floor(diff / 60)}h${diff % 60 ? ` ${diff % 60}m` : ""}`;
}

function Fact({ icon, label, value, extra }: { icon: IconName; label: string; value: string; extra?: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <Icon name={icon} className="text-rose" />
      <span className="text-[12px] text-muted">{label}</span>
      <span className="text-[16px] font-bold">{value}</span>
      {extra && <span className="text-[12px] text-muted">{extra}</span>}
    </div>
  );
}

export function CourseDetail() {
  const { id } = useParams<{ id: string }>();
  const { courses } = useStore();
  if (!courses) return <Loading className="min-h-screen bg-white" />;
  const course = courses.find((c) => c.id === id);
  return course ? <CourseContent course={course} /> : <NotFoundNotice text="Este curso ya no está disponible" />;
}

function CourseContent({ course: c }: { course: Course }) {
  const router = useRouter();
  const goBack = useGoBack();
  const { courseStatus, isAdmin, profile, requireLogin, settings, toast, uid } = useStore();
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const closeDelete = useCallback(() => setDeleting(false), []);
  const [open, setOpen] = useState(false);
  const status = courseStatus(c.id);
  const finished = !isUpcoming(c) && status !== "aceptado";

  const run = async (action: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try {
      await action();
      toast(done);
      return true;
    } catch (e) {
      toast(errorMessage(e));
      return false;
    } finally {
      setBusy(false);
    }
  };
  const onAction = () => {
    if (status === "aceptado") {
      window.open(calendarLink(c), "_blank", "noopener,noreferrer");
    } else if (status === "solicitar" && requireLogin() && uid && profile) {
      run(() => requestCourse(uid, profile, c), "La solicitud se envió correctamente.");
    }
  };
  const onDelete = async () => {
    // Primero se sale: al borrarse, este detalle deja de existir.
    if (await run(() => deleteItem("courses", c.id, [c.image, c.instructorImage]), "El curso se eliminó correctamente.")) router.push("/");
  };

  return (
    <div className="min-h-screen bg-white">
      <main className="relative mx-auto max-w-[820px] pb-[120px]">
        <Photo src={c.image} alt={c.title} sizes="(max-width: 820px) 100vw, 820px" className="h-[280px] rounded-b-2xl" />
        <div className="absolute right-3 top-4 flex gap-2">
          {isAdmin && (
            <>
              <RoundButton icon="edit" label="Editar" onClick={() => router.push(`/admin/cursos/${c.id}`)} className={`size-11 bg-[#FFD9DE] text-[#3E0014] ${SHADOW}`} />
              <RoundButton icon="trash" label="Eliminar" onClick={() => setDeleting(true)} className={`size-11 bg-[#F9DEDC] text-[#410E0B] ${SHADOW}`} />
            </>
          )}
          {!isAdmin && <FavoriteButton id={c.id} type="COURSE" variant="detail" />}
          <RoundButton icon="close" label="Cerrar" iconSize={22} onClick={goBack} className={`size-11 bg-[#FEEEEE] text-mauve ${SHADOW}`} />
        </div>

        <div className="p-4">
          <h1 className="title mb-3 text-[28px] font-bold uppercase leading-[1.1]">{c.title}</h1>
          <div className="flex justify-evenly gap-2 rounded-3xl bg-white px-2 py-3 text-center shadow-[0_1px_6px_rgba(0,0,0,0.08)]">
            <Fact icon="cash" label="Costo Total:" value={moneyShort(c.cost)} />
            <Fact icon="wallet" label="Apartado" value={moneyShort(c.deposit)} />
            <Fact icon="timer" label="Horario" value={duration(c.start, c.end)} extra={`${c.start} - ${c.end}`} />
          </div>

          <a {...(c.lat !== null && c.lng !== null && { href: mapsLink(c.lat, c.lng), target: "_blank", rel: "noopener noreferrer" })} className="mt-3 flex w-full items-center gap-3.5 rounded-3xl bg-white p-3 text-left shadow-[0_1px_6px_rgba(0,0,0,0.08)]">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-blush-soft text-rose">
              <Icon name="calendar" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="title block text-[19px] font-bold text-[#2D2D2D]">{longDate(c.date)}</span>
              <span className="text-[13px] text-muted">
                {c.location}{c.lat !== null && <> · <span className="font-bold text-rose-deep">Ver ubicación</span></>}
              </span>
            </span>
            <Icon name="chevron" size={20} className="text-[#C7C7C7]" />
          </a>

          <h2 className="title mb-1.5 mt-5 text-[22px] font-bold">Acerca del curso</h2>
          <p className="whitespace-pre-line text-[14px] leading-[1.6] text-[#333]">{c.description}</p>

          <div className="mt-4 rounded-xl border border-[#F0F0F0] bg-white">
            <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center p-4 text-left">
              <span className="title flex-1 text-[20px] font-bold">Lo que aprenderás (Temario)</span>
              <Icon name={open ? "expandLess" : "expandMore"} />
            </button>
            {open && (
              <div className="flex flex-col gap-1 px-4 pb-4">
                {c.syllabus.map((t, i) => (
                  <div key={i} className="text-[14px]">• Día {i + 1}: {t}</div>
                ))}
              </div>
            )}
          </div>

          <h2 className="title mb-4 mt-6 text-[22px] font-bold">Instructor(a)</h2>
          <div className="flex items-center gap-4">
            <Photo src={c.instructorImage} alt={c.instructor} sizes="80px" className="size-20 rounded-full" />
            <div>
              <div className="title text-[20px] font-bold">{c.instructor}</div>
              <div className="text-[14px] leading-[18px] text-[#444]">{c.instructorBio}</div>
            </div>
          </div>

          <MoreInfo whatsappHref={waLink(settings.whatsapp, courseMessage(c))} />
        </div>
      </main>

      {deleting && <ConfirmDialog text="¿Seguro que deseas eliminar este curso? Esta acción no se puede deshacer." confirm="Eliminar" busy={busy} onClose={closeDelete} onConfirm={onDelete} />}

      {!isAdmin && <div className="fixed inset-x-0 bottom-0 z-20 flex justify-center bg-linear-to-b from-white/0 to-white to-40% p-4">
        <button
          type="button"
          onClick={onAction}
          disabled={busy || finished || status === "pendiente"}
          className={`flex h-[55px] w-full max-w-[780px] items-center justify-center gap-2.5 rounded-[28px] bg-[#FCF4F5] text-[15px] font-medium shadow-[0_2px_6px_rgba(0,0,0,0.18)] ${finished || status === "pendiente" ? "text-[#7a7a7a]" : "text-rose-deep"}`}
        >
          {status === "aceptado" && <Icon name="calendarCheck" size={22} className="text-rose" />}
          {finished ? "Este curso ya terminó" : { solicitar: "Registrar", pendiente: "Solicitud pendiente", aceptado: "Agregar al calendario" }[status]}
        </button>
      </div>}
    </div>
  );
}
