"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import { BankDetails, DoneScreen, HEADER, RoundButton } from "@/components/ui";
import type { Service } from "@/lib/catalog";
import { money } from "@/lib/format";

const DAY_NAMES = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const MONTHS = ["ENERO", "FEBRERO", "MARZO", "ABRIL", "MAYO", "JUNIO", "JULIO", "AGOSTO", "SEPTIEMBRE", "OCTUBRE", "NOVIEMBRE", "DICIEMBRE"];
const SLOTS = ["10:00", "11:30", "13:00", "15:00", "16:30", "18:00"];
const LABEL = "mb-2.5 mt-6 text-[12px] font-medium tracking-[0.1em] text-muted";

/** Los próximos 10 días a partir de mañana, sin domingos. */
function nextDays() {
  const days: Date[] = [];
  const d = new Date();
  d.setDate(d.getDate() + 1);
  while (days.length < 10) {
    if (d.getDay() !== 0) days.push(new Date(d));
    d.setDate(d.getDate() + 1);
  }
  return days;
}

/** Horarios ocupados de ejemplo; después saldrán de las citas en Firestore. */
const takenSlots = (dayIndex: number) => (dayIndex % 2 ? ["13:00"] : ["11:30", "16:30"]);

export function BookingScreen({ service: s }: { service: Service }) {
  const router = useRouter();
  // Dependen de la fecha de hoy en el navegador, así que se calculan en el cliente.
  const [days, setDays] = useState<Date[]>([]);
  const [dayIndex, setDayIndex] = useState<number | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDays(nextDays());
  }, []);

  const day = days[dayIndex ?? 0];
  const taken = dayIndex === null ? [] : takenSlots(dayIndex);
  const ready = dayIndex !== null && time !== null;

  if (done && day) {
    return (
      <DoneScreen
        badge="Cita reservada"
        title="¡Te esperamos!"
        text="Tu reserva quedó registrada. Realiza tu anticipo a la siguiente cuenta CLABE y envía tu comprobante desde la sección de Órdenes."
      >
        <div className="mt-7 w-full max-w-[440px] rounded-2xl bg-white p-4 text-left shadow-[0_1px_5px_rgba(0,0,0,0.1)]">
          <div className="flex justify-between">
            <span className="text-[12px] font-medium tracking-[0.12em] text-muted">RESUMEN</span>
            <span className="text-[14px] font-bold text-rose-deep">#R-1042</span>
          </div>
          <div className="title mt-2 text-[20px] font-bold">{s.title}</div>
          <div className="text-[13px] text-muted">
            {DAY_NAMES[day.getDay()]} {day.getDate()} {MONTHS[day.getMonth()].slice(0, 3).toLowerCase()} · {time} h · {s.hours} h
          </div>
          <div className="mt-3 flex justify-between border-t border-[#f0e3df] pt-3">
            <span>Total</span>
            <span className="title text-[20px] font-bold">{money(s.price)}</span>
          </div>
        </div>
        <div className="mt-3 w-full max-w-[440px] rounded-2xl bg-[#FBF0D9] p-4 text-left shadow-[0_1px_5px_rgba(0,0,0,0.08)]">
          <div className="text-[18px] font-bold">Anticipo: {money(s.deposit)}</div>
          <BankDetails />
        </div>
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
            <div className="text-[12px] text-muted">{s.hours} h · {money(s.price)}</div>
            <div className="text-[12px] font-bold text-[#8C5F14]">Anticipo: {money(s.deposit)}</div>
          </div>
        </div>

        <div className={LABEL}>ELIGE EL DÍA{day && ` · ${MONTHS[day.getMonth()]} ${day.getFullYear()}`}</div>
        <div className="scroll-x min-h-[70px] gap-2">
          {days.map((d, i) => {
            const active = i === dayIndex;
            return (
              <button
                key={d.getTime()}
                type="button"
                aria-pressed={active}
                onClick={() => { setDayIndex(i); setTime(null); }}
                className={`flex shrink-0 flex-col items-center gap-0.5 rounded-2xl px-[18px] py-3 shadow-[0_1px_3px_rgba(0,0,0,0.06)] ${active ? "bg-rose text-white" : "bg-white text-black"}`}
              >
                <span className={`text-[11px] ${active ? "" : "text-muted"}`}>{DAY_NAMES[d.getDay()]}</span>
                <span className="title text-[22px] font-bold">{d.getDate()}</span>
              </button>
            );
          })}
        </div>

        <div className={LABEL}>HORARIOS DISPONIBLES</div>
        <div className="grid grid-cols-3 gap-2.5">
          {dayIndex !== null && SLOTS.map((t) => {
            const isTaken = taken.includes(t);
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
            disabled={!ready}
            onClick={() => { setDone(true); window.scrollTo(0, 0); }}
            className={`h-[52px] w-full rounded-full text-[15px] font-bold text-white ${ready ? "bg-rose" : "bg-[#E8B9C1]"}`}
          >
            {ready ? "Confirmar reserva" : "Elige fecha y hora"}
          </button>
        </div>
      </div>
    </div>
  );
}
