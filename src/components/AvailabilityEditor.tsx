"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/components/store";
import { INPUT, Loading, PRIMARY, RoundButton, Sheet } from "@/components/ui";
import { getSchedule, saveSchedule } from "@/lib/data";
import { errorMessage } from "@/lib/firebase";
import { DAY_NAMES, fromIso, isoDate } from "@/lib/format";
import type { Schedule, Slot } from "@/lib/types";

/** Días y horarios de cada servicio, para los próximos 60 días. */
export function AvailabilityEditor({ onClose }: { onClose: () => void }) {
  const { services = [], toast } = useStore();
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "");
  const [days] = useState(() => Array.from({ length: 60 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return isoDate(d);
  }));
  const [date, setDate] = useState(days[0]);
  const [time, setTime] = useState("10:00");
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!serviceId) return;
    let active = true;
    getSchedule(serviceId).then((s) => active && setSchedule(s), (e) => active && toast(errorMessage(e)));
    return () => { active = false; };
  }, [serviceId, toast]);

  const slots = schedule?.[date] ?? [];
  const setSlots = (next: Slot[]) => {
    setDirty(true);
    setSchedule((s) => {
      const rest = { ...s };
      delete rest[date];
      return next.length ? { ...rest, [date]: next.sort((a, b) => a.time.localeCompare(b.time)) } : rest;
    });
  };
  const add = () => {
    if (!time) return;
    if (slots.some((s) => s.time === time)) return toast("Ese horario ya existe");
    setSlots([...slots, { time, occupied: false }]);
  };
  const save = async () => {
    if (!schedule) return;
    setSaving(true);
    try {
      await saveSchedule(serviceId, schedule);
      setDirty(false);
      toast("Disponibilidad guardada");
    } catch (e) {
      toast(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet label="Disponibilidad de citas" onClose={onClose}>
      <h2 className="title text-[22px] font-bold">Disponibilidad de citas</h2>
      <p className="mb-3 text-[13px] text-muted">Cada servicio tiene sus propios días y horarios.</p>
      {services.length === 0 ? <p className="py-6 text-center text-muted">Primero agrega un servicio.</p> : (
        <>
          <select
            aria-label="Servicio"
            value={serviceId}
            disabled={dirty || saving}
            onChange={(e) => { setSchedule(null); setServiceId(e.target.value); }}
            className={`${INPUT} disabled:opacity-60`}
          >
            {services.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
          </select>
          {dirty && <p className="mt-1 text-[12px] text-[#8C5F14]">Guarda los cambios antes de elegir otro servicio.</p>}
          {!schedule ? <Loading className="h-40" /> : (
            <>
              <div className="scroll-x mt-4 gap-2 pb-1">
                {days.map((iso) => {
                  const d = fromIso(iso);
                  const active = iso === date;
                  return (
                    <button key={iso} type="button" aria-pressed={active} aria-label={iso} onClick={() => setDate(iso)} className={`flex shrink-0 flex-col items-center rounded-2xl px-4 py-2.5 ${active ? "bg-rose text-white" : "bg-blush-soft"}`}>
                      <span className="text-[11px]">{DAY_NAMES[d.getDay()]}</span>
                      <span className="title text-[20px] font-bold leading-tight">{d.getDate()}</span>
                      <span className={`mt-0.5 size-1.5 rounded-full ${schedule[iso]?.length ? (active ? "bg-white" : "bg-rose") : ""}`} />
                    </button>
                  );
                })}
              </div>
              <div className="mb-2 mt-4 text-[12px] font-medium tracking-[0.1em] text-muted">HORARIOS DEL DÍA</div>
              <div className="flex gap-2">
                <input type="time" aria-label="Hora" value={time} onChange={(e) => setTime(e.target.value)} className={INPUT} />
                <button type="button" onClick={add} className={`${PRIMARY} shrink-0 px-5`}>Agregar horario</button>
              </div>
              {slots.length === 0 && <p className="py-5 text-center text-[14px] text-muted">Sin horarios para este día</p>}
              {slots.map((s) => (
                <div key={s.time} className="flex items-center justify-between border-b border-[#f3e6e8] py-2">
                  <span className={`font-bold ${s.occupied ? "text-[#8a8a8a] line-through" : ""}`}>{s.time}</span>
                  <span className="flex items-center gap-1">
                    <button type="button" onClick={() => setSlots(slots.map((x) => (x.time === s.time ? { ...x, occupied: !x.occupied } : x)))} className="p-2 text-[14px] font-bold text-rose-deep">
                      {s.occupied ? "Liberar" : "Ocupar"}
                    </button>
                    <RoundButton icon="trash" label={`Eliminar horario ${s.time}`} onClick={() => setSlots(slots.filter((x) => x.time !== s.time))} className="size-10 text-rose" />
                  </span>
                </div>
              ))}
              <button type="button" disabled={!dirty || saving} onClick={save} className={`${PRIMARY} mt-5 h-[52px] w-full disabled:opacity-50`}>
                {saving ? "Guardando…" : "Guardar disponibilidad"}
              </button>
            </>
          )}
        </>
      )}
    </Sheet>
  );
}
