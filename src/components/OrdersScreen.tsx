"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { useStore } from "@/components/store";
import { BankDetails, BottomNav, TabbedHeader } from "@/components/ui";
import type { Course } from "@/lib/catalog";
import { DEMO_PRODUCT_ORDERS, DEMO_RESERVATIONS, STATUS_STYLE, type OrderStatus } from "@/lib/demo";
import { money, moneyShort } from "@/lib/format";

const CARD = "mx-4 my-2 rounded-3xl bg-white p-4 shadow-[0_1px_5px_rgba(0,0,0,0.1)]";
const META = "inline-flex items-center gap-1.5 text-[13px] text-[#555]";

function Status({ status }: { status: OrderStatus }) {
  const { label, className } = STATUS_STYLE[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${className}`}>
      <span className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}

export function OrdersScreen({ courses, isAdmin }: { courses: Course[]; isAdmin: boolean }) {
  const { courseStatus } = useStore();
  const [tab, setTab] = useState("servicios");
  const requests = courses.flatMap((c) => {
    const status = courseStatus[c.id];
    return status === "pendiente" || status === "aceptado" ? [{ ...c, status }] : [];
  });

  return (
    <div className="pb-[130px]">
      <TabbedHeader
        title="Solicitudes"
        current={tab}
        onSelect={setTab}
        tabs={[
          { key: "cursos", label: "Cursos", count: requests.length },
          { key: "productos", label: "Productos", count: DEMO_PRODUCT_ORDERS.length },
          { key: "servicios", label: "Servicios", count: DEMO_RESERVATIONS.length },
        ]}
      />
      <main className="mx-auto grid max-w-[1180px] grid-cols-[repeat(auto-fill,minmax(min(100%,460px),1fr))] items-start py-2">
        {tab === "servicios" && DEMO_RESERVATIONS.map((r) => (
          <article key={r.number} className={CARD}>
            <div className="flex justify-between gap-2">
              <div className="min-w-0">
                <h2 className="title text-[18px] font-bold text-rose-deep">{r.title}</h2>
                <div className="text-[12px] text-muted">{r.number}</div>
              </div>
              <div className="title text-[22px] font-bold">{money(r.price)}</div>
            </div>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className={META}><Icon name="clock" size={14} className="text-hint" />{r.when}</span>
              <Status status={r.status} />
            </div>
            {r.status === "pendiente_anticipo" && (
              <div className="mt-3 rounded-2xl bg-[#FBF0D9] p-3.5">
                <p className="mb-2 text-[13px] text-[#6B5A2E]">Para confirmar tu cita realiza el anticipo y envía tu comprobante.</p>
                <div className="text-[16px] font-bold">Anticipo: {money(r.deposit)}</div>
                <BankDetails />
                <button type="button" className="mt-2.5 h-11 w-full rounded-xl bg-rose font-bold text-white">Enviar comprobante</button>
              </div>
            )}
          </article>
        ))}

        {tab === "productos" && DEMO_PRODUCT_ORDERS.map((o) => (
          <article key={o.number} className={CARD}>
            <div className="flex justify-between gap-2">
              <div>
                <h2 className="title text-[18px] font-bold text-rose-deep">{o.number}</h2>
                <span className={META}><Icon name="calendar" size={14} className="text-hint" />{o.date}</span>
              </div>
              <div className="title text-[22px] font-bold">{money(o.total)}</div>
            </div>
            <div className="mt-2 text-[13px] text-[#333]">
              {o.lines.map((l) => <div key={l}>• {l}</div>)}
            </div>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[13px] font-medium text-rose-deep">{o.delivery}</div>
                <div className="text-[12px] text-muted">{o.address}</div>
              </div>
              <Status status={o.status} />
            </div>
          </article>
        ))}

        {tab === "cursos" && requests.map((c) => (
          <article key={c.id} className={CARD}>
            <div className="flex justify-between gap-2">
              <h2 className="title text-[18px] font-bold uppercase text-rose-deep">{c.title}</h2>
              <div className="text-right">
                <div className="title text-[22px] font-bold">{moneyShort(c.cost)}</div>
                <div className="text-[12px] text-muted">Apartar con {moneyShort(c.deposit)}</div>
              </div>
            </div>
            <div className="mt-2 flex flex-col gap-1">
              <span className={META}><Icon name="calendar" size={14} className="text-hint" />{c.shortDate} · {c.start} - {c.end}</span>
              <span className={META}><Icon name="pin" size={14} className="text-hint" />{c.location}</span>
            </div>
            <div className="mt-2.5 flex items-center justify-between">
              <Status status={c.status} />
              <Link href={`/cursos/${c.id}`} className="inline-flex items-center gap-0.5 text-[13px] font-bold text-rose-deep">
                Ver detalle
                <Icon name="chevron" size={16} className="text-rose" />
              </Link>
            </div>
          </article>
        ))}
      </main>
      <BottomNav current="orders" isAdmin={isAdmin} />
    </div>
  );
}
