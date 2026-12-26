"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import { GuestNotice, useStore } from "@/components/store";
import { BankDetails, DoneScreen, EmptyText, HEADER, Loading, NotFoundNotice, RoundButton } from "@/components/ui";
import { createReservation, getSchedule, getTakenTimes } from "@/lib/data";
import { errorMessage } from "@/lib/firebase";
import { DAY_NAMES, durationLabel, firstName, fromIso, isoDate, money, MONTHS } from "@/lib/format";
import type { Reservation, Schedule, Service } from "@/lib/types";

const LABEL = "mb-2.5 mt-6 text-[12px] font-medium tracking-[0.1em] text-muted";

/** "Vie 19 Junio 2026", el mismo texto que guardan las apps. */
const dateLabel = (d: Date) => `${DAY_NAMES[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;

/** Días desde hoy que tienen al menos un horario libre; los de hoy que ya pasaron no cuentan. */
function openDays(schedule: Schedule) {
  const now = new Date();
  const today = isoDate(now);
  const clock = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  return Object.entries(schedule)
    .filter(([date]) => date >= today)
    .map(([date, slots]) => ({ date, slots: date === today ? slots.filter((s) => s.time > clock) : slots }))
    .filter((d) => d.slots.some((s) => !s.occupied))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function BookingScreen() {
  const { id } = useParams<{ id: string }>();
  const { services, ready, isGuest, isAdmin } = useStore();
  if (!services || !ready) return <Loading className="min-h-screen" />;
  const service = services.find((s) => s.id === id);
  if (!service) return <NotFoundNotice text="Este servicio ya no está disponible" />;
  if (isGuest) return <GuestNotice text="Inicia sesión para ver los horarios y reservar tu cita." />;
  if (isAdmin) return <NotFoundNotice text="Las reservas se hacen desde una cuenta de clienta" />;
  return <Booking service={service} />;
}

function Booking({ service: s }: { service: Service }) {
  const router = useRouter();
  const { uid, profile, toast } = useStore();
  const [days, setDays] = useState<ReturnType<typeof openDays> | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [taken, setTaken] = useState<string[] | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState<Reservation | null>(null);

  useEffect(() => {
    let active = true;
    getSchedule(s.id).then(
      (schedule) => active && setDays(openDays(schedule)),
      (e) => { if (active) { toast(errorMessage(e)); setDays([]); } },
    );
    return () => { active = false; };
  }, [s.id, toast]);

  useEffect(() => {
    if (!date) return;
    let active = true;
    getTakenTimes(s.id, date).then((t) => active && setTaken(t), (e) => active && toast(errorMessage(e)));
    return () => { active = false; };
  }, [s.id, date, toast]);

  const day = date ? fromIso(date) : days?.[0] ? fromIso(days[0].date) : null;
  const slots = days?.find((d) => d.date === date)?.slots ?? [];
  const ready = date !== null && time !== null;

  const confirm = async () => {
    if (!date || !time || !uid || !profile) return;
    setSaving(true);
    try {
      // Otra persona pudo apartarlo mientras se elegía.
      const [nowTaken, schedule] = await Promise.all([getTakenTimes(s.id, date), getSchedule(s.id)]);
      const slot = schedule[date]?.find((x) => x.time === time);
      if (nowTaken.includes(time) || !slot || slot.occupied) {
        setDays(openDays(schedule));
        setTaken(nowTaken);
        setTime(null);
        toast("Ese horario se acaba de ocupar. Elige otro.");
        return;
      }
      setDone(await createReservation({
        serviceId: s.id, serviceName: s.title, durationLabel: durationLabel(s.hours), price: s.price, deposit: s.deposit,
        userId: uid, nameUser: firstName(profile.name), emailUser: profile.email, phoneUser: profile.phone,
        date, dateLabel: dateLabel(fromIso(date)), time,
      }));
      window.scrollTo(0, 0);
    } catch (e) {
      toast(errorMessage(e, "No se pudo registrar la reserva"));
    } finally {
      setSaving(false);
    }
  };

  if (done) {
    return (
      <DoneScreen
        badge="Cita reservada"
        title="¡Te esperamos!"
        text="Tu reserva quedó registrada. Realiza tu anticipo a la siguiente cuenta CLABE y envía tu comprobante desde la sección de Órdenes."
      >
        <div className="mt-7 w-full max-w-[440px] rounded-2xl bg-white p-4 text-left shadow-[0_1px_5px_rgba(0,0,0,0.1)]">
          <div className="flex justify-between">
            <span className="text-[12px] font-medium tracking-[0.12em] text-muted">RESUMEN</span>
            <span className="text-[14px] font-bold text-rose-deep">#{done.reservationNumber}</span>
          </div>
          <div className="title mt-2 text-[20px] font-bold">{s.title}</div>
          <div className="text-[13px] text-muted">
            {done.dateLabel} · {done.time} h · {done.durationLabel}
          </div>
          <div className="mt-3 flex justify-between border-t border-[#f0e3df] pt-3">
            <span>Total</span>
            <span className="title text-[20px] font-bold">{money(s.price)}</span>
          </div>
        </div>
        {s.deposit > 0 && <div className="mt-3 w-full max-w-[440px] rounded-2xl bg-[#FBF0D9] p-4 text-left shadow-[0_1px_5px_rgba(0,0,0,0.08)]">
          <div className="text-[18px] font-bold">Anticipo: {money(s.deposit)}</div>
          <BankDetails />
        </div>}
        <Link href="/" className="mt-6 flex h-[52px] w-full max-w-[440px] items-center justify-center rounded-full bg-ink font-bold text-white">
          Volver al inicio
        </Link>
      </DoneScreen>
    );
  }

  return (
    <div className="pb-[110px]">
      <header className={`${HEADER} px-4 pb-4 pt-7`}>
        <div className="mx-auto flex max-w-[820px] items-center gap-3">
          <RoundButton icon="back" label="Regresar" onClick={() => router.push(`/servicios/${s.id}`)} />
          <div>
            <h1 className="title text-[22px] font-bold">Reservar cita</h1>
            <div className="text-[12px] text-[#333]">{s.title}</div>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[820px] p-4">
        <div className="flex items-center gap-3 rounded-[20px] bg-white p-3 shadow-[0_1px_5px_rgba(0,0,0,0.1)]">
          <div className="flex size-14 items-center justify-center rounded-[14px] bg-rose/10 text-rose">
            <Icon name="star" size={26} />
          </div>
          <div>
            <div className="title text-[17px] font-bold">{s.title}</div>
            <div className="text-[12px] text-muted">{durationLabel(s.hours)} · {money(s.price)}</div>
            {s.deposit > 0 && <div className="text-[12px] font-bold text-[#8C5F14]">Anticipo: {money(s.deposit)}</div>}
          </div>
        </div>

        <div className={LABEL}>ELIGE EL DÍA{day && ` · ${MONTHS[day.getMonth()].toUpperCase()} ${day.getFullYear()}`}</div>
        {!days && <Loading className="h-24" />}
        {days?.length === 0 && <EmptyText>Por ahora no hay horarios disponibles para este servicio.</EmptyText>}
        <div className="scroll-x gap-2">
          {days?.map(({ date: iso }) => {
            const d = fromIso(iso);
            const active = iso === date;
            return (
              <button
                key={iso}
                type="button"
                aria-pressed={active}
                onClick={() => { if (iso !== date) { setDate(iso); setTaken(null); setTime(null); } }}
                className={`flex shrink-0 flex-col items-center gap-0.5 rounded-2xl px-[18px] py-3 shadow-[0_1px_3px_rgba(0,0,0,0.06)] ${active ? "bg-rose text-white" : "bg-white text-black"}`}
              >
                <span className={`text-[11px] ${active ? "" : "text-muted"}`}>{DAY_NAMES[d.getDay()]}</span>
                <span className="title text-[22px] font-bold">{d.getDate()}</span>
              </button>
            );
          })}
        </div>

        {date && <div className={LABEL}>HORARIOS DISPONIBLES</div>}
        {date && !taken && <Loading className="h-16" />}
        <div className="grid grid-cols-3 gap-2.5">
          {taken && slots.map(({ time: t, occupied }) => {
            const isTaken = occupied || taken.includes(t);
            const active = t === time;
            return (
              <button
                key={t}
                type="button"
                disabled={isTaken}
                aria-pressed={active}
                onClick={() => setTime(t)}
                className={`rounded-[18px] py-3.5 text-[14px] font-bold shadow-[0_1px_3px_rgba(0,0,0,0.06)] ${active ? "bg-rose text-white" : isTaken ? "bg-white text-[#c4c4c4] line-through" : "bg-white text-black"}`}
              >
                {t}
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex items-start gap-2.5 rounded-2xl bg-[#FAF3E7] p-3.5">
          <Icon name="info" size={18} className="text-[#B08A3E]" />
          <p className="text-[13px] leading-[1.5] text-[#6B5B3E]">
            Para apartar tu cita se solicita un anticipo. Al confirmar, en la sección de Órdenes verás la cuenta CLABE y el monto del anticipo para enviar tu comprobante.
          </p>
        </div>
      </main>
      <div className="fixed inset-x-0 bottom-0 z-20 flex justify-center">
        <div className="w-full max-w-[820px] rounded-t-3xl bg-white p-4 shadow-[0_-4px_16px_rgba(0,0,0,0.12)]">
          <button
            type="button"
            disabled={!ready || saving}
            onClick={confirm}
            className={`h-[52px] w-full rounded-full text-[15px] font-bold text-white ${ready ? "bg-rose" : "bg-[#E8B9C1]"}`}
          >
            {saving ? "Reservando…" : ready ? "Confirmar reserva" : "Elige fecha y hora"}
          </button>
        </div>
      </div>
    </div>
  );
}
