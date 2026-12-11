"use client";

import { useEffect, useState } from "react";
import { waLink } from "@/lib/site";
import { WhatsAppButton } from "@/components/ui";

const DAY_NAMES = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const TIMES = ["10:00", "11:00", "12:00", "13:00", "16:00", "17:00", "18:00"];

type Day = { label: string; iso: string };

function nextSevenDays(): Day[] {
  const today = new Date();
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    return {
      label: `${DAY_NAMES[d.getDay()]} ${d.getDate()}`,
      iso: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
    };
  });
}

const ACTIVE = {
  rose: "border-rose bg-rose text-white",
  plum: "border-plum bg-plum text-white",
  gold: "border-gold bg-gold text-white",
};
const IDLE = "border-blush-line bg-blush text-body hover:border-rose/50";

function Chip({
  active,
  color,
  rounded,
  onClick,
  children,
}: {
  active: boolean;
  color: keyof typeof ACTIVE;
  rounded: "full" | "xl";
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`border font-semibold transition-colors ${
        rounded === "full" ? "rounded-full px-[18px] py-2.5 text-sm" : "min-w-16 rounded-xl px-4 py-2.5 text-[13px]"
      } ${active ? ACTIVE[color] : IDLE}`}
    >
      {children}
    </button>
  );
}

export function BookingForm({ services }: { services: { id: string; name: string }[] }) {
  const [serviceId, setServiceId] = useState(services[0]?.id);
  const [dayIndex, setDayIndex] = useState(0);
  const [timeIndex, setTimeIndex] = useState(2);
  // Las fechas dependen del día de hoy en el navegador, así que se calculan en el cliente.
  const [days, setDays] = useState<Day[]>([]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDays(nextSevenDays());
  }, []);

  const service = services.find((s) => s.id === serviceId) ?? services[0];
  const day = days[dayIndex];
  const time = TIMES[timeIndex];

  const message = `Hola, quiero reservar una cita:\nServicio: ${service?.name}\nDía: ${day?.label ?? ""}\nHora: ${time}`;

  return (
    <div className="flex flex-col gap-7 rounded-[20px] border border-line bg-white p-6 sm:p-8">
      <fieldset>
        <legend className="mb-3.5 text-base font-bold text-ink">1. Elige el servicio</legend>
        <div className="flex flex-wrap gap-2.5">
          {services.map((s) => (
            <Chip key={s.id} active={s.id === serviceId} color="rose" rounded="full" onClick={() => setServiceId(s.id)}>
              {s.name}
            </Chip>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3.5 text-base font-bold text-ink">2. Elige el día</legend>
        <div className="flex min-h-[42px] flex-wrap gap-2.5">
          {days.map((d, i) => (
            <Chip key={d.iso} active={i === dayIndex} color="plum" rounded="xl" onClick={() => setDayIndex(i)}>
              {d.label}
            </Chip>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3.5 text-base font-bold text-ink">3. Elige el horario</legend>
        <div className="flex flex-wrap gap-2.5">
          {TIMES.map((t, i) => (
            <Chip key={t} active={i === timeIndex} color="gold" rounded="xl" onClick={() => setTimeIndex(i)}>
              {t}
            </Chip>
          ))}
        </div>
      </fieldset>

      <p className="rounded-xl bg-blush px-4 py-3.5 text-[13px] leading-relaxed text-muted">
        Para apartar tu cita se solicita un anticipo. Te enviamos los datos por WhatsApp al confirmar.
      </p>

      <WhatsAppButton href={waLink(message)} className="bg-rose p-4 text-base font-extrabold text-white">
        Confirmar reserva por WhatsApp
      </WhatsAppButton>
    </div>
  );
}
