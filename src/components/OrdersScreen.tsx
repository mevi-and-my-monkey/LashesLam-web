"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminCourses, AdminOrders, AdminReservations } from "@/components/AdminRequests";
import { Icon } from "@/components/icons";
import { GuestNotice, useStore } from "@/components/store";
import { BankDetails, BottomNav, EmptyText, Loading, TabbedHeader } from "@/components/ui";
import { setReservationStatus } from "@/lib/data";
import { money, moneyShort, timestampDate } from "@/lib/format";
import { waLink } from "@/lib/links";
import { STATUS_STYLE } from "@/lib/status";
import type { CourseRequest, ProductOrder, Reservation } from "@/lib/types";

export const CARD = "mx-4 my-2 rounded-3xl bg-white p-4 shadow-[0_1px_5px_rgba(0,0,0,0.1)]";
export const META = "inline-flex items-center gap-1.5 text-[13px] text-[#555]";

export function Status({ status }: { status: string }) {
  const { label, className } = STATUS_STYLE[status] ?? STATUS_STYLE.pendiente;
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${className}`}>
      <span className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}

/** El precio de los cursos se guarda como texto. */
const textPrice = (v: string) => (v && Number.isFinite(Number(v)) ? moneyShort(Number(v)) : v);

export function CourseInfo({ request: c }: { request: CourseRequest }) {
  return (
    <>
      <div className="flex justify-between gap-2">
        <h2 className="title text-[18px] font-bold uppercase text-rose-deep">{c.courseName}</h2>
        <div className="shrink-0 text-right">
          <div className="title text-[22px] font-bold">{textPrice(c.price)}</div>
          {c.apartar && <div className="text-[12px] text-muted">Apartar con {textPrice(c.apartar)}</div>}
        </div>
      </div>
      <div className="mt-2 flex flex-col gap-1">
        <span className={META}><Icon name="calendar" size={14} className="text-hint" />{c.date} · {c.schedule}</span>
        {c.location && <span className={META}><Icon name="pin" size={14} className="text-hint" />{c.location}</span>}
      </div>
    </>
  );
}

export function OrderInfo({ order: o }: { order: ProductOrder }) {
  return (
    <>
      <div className="flex justify-between gap-2">
        <div>
          <h2 className="title text-[18px] font-bold text-rose-deep">#{o.orderNumber}</h2>
          <span className={META}><Icon name="calendar" size={14} className="text-hint" />{timestampDate(o.timestamp)}</span>
        </div>
        <div className="title text-[22px] font-bold">{money(o.total)}</div>
      </div>
      <div className="mt-2 text-[13px] text-[#333]">
        {o.items.map((i, n) => <div key={n}>• {i.quantity} x {i.title}</div>)}
      </div>
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          {o.deliveryType && <div className="text-[13px] font-medium text-rose-deep">{o.deliveryType === "domicilio" ? "Envío a domicilio" : "Recoger en tienda"}</div>}
          {o.deliveryType === "domicilio" && <div className="text-[12px] text-muted">{o.address}</div>}
        </div>
        <Status status={o.status} />
      </div>
    </>
  );
}

export function ReservationInfo({ reservation: r }: { reservation: Reservation }) {
  return (
    <>
      <div className="flex justify-between gap-2">
        <div className="min-w-0">
          <h2 className="title text-[18px] font-bold text-rose-deep">{r.serviceName}</h2>
          <div className="text-[12px] text-muted">#{r.reservationNumber}</div>
        </div>
        <div className="title text-[22px] font-bold">{money(r.price)}</div>
      </div>
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
        <span className={META}><Icon name="clock" size={14} className="text-hint" />{r.dateLabel} · {r.time} h · {r.durationLabel}</span>
        <Status status={r.status} />
      </div>
    </>
  );
}

export function OrdersScreen() {
  const { courseRequests, orders, reservations, isAdmin, isGuest } = useStore();
  const [tab, setTab] = useState("cursos");
  const list = { cursos: courseRequests, productos: orders, servicios: reservations }[tab];
  const shown = (items?: { status: string }[]) => items?.filter((i) => !isAdmin || i.status !== "archivado").length ?? 0;

  return (
    <div className="pb-[130px]">
      <TabbedHeader
        title="Solicitudes"
        current={tab}
        onSelect={setTab}
        tabs={[
          { key: "cursos", label: "Cursos", count: shown(courseRequests) },
          { key: "productos", label: "Productos", count: shown(orders) },
          { key: "servicios", label: "Servicios", count: shown(reservations) },
        ]}
      />
      <main className="mx-auto max-w-[1180px]">
        {isGuest ? (
          <GuestNotice text="Inicia sesión para ver tus cursos, pedidos y citas." />
        ) : !list ? (
          <Loading />
        ) : isAdmin ? (
          <>
            {tab === "cursos" && <AdminCourses />}
            {tab === "productos" && <AdminOrders />}
            {tab === "servicios" && <AdminReservations />}
          </>
        ) : (
          <CardGrid>
            {tab === "cursos" && courseRequests?.map((c) => (
              <article key={c.requestId} className={CARD}>
                <CourseInfo request={c} />
                <div className="mt-2.5 flex items-center justify-between">
                  <Status status={c.status === "aceptado" ? "confirmado" : "pendiente"} />
                  <Link href={`/cursos/${c.courseId}`} className="inline-flex items-center gap-0.5 text-[13px] font-bold text-rose-deep">
                    Ver detalle
                    <Icon name="chevron" size={16} className="text-rose" />
                  </Link>
                </div>
              </article>
            ))}
            {tab === "productos" && orders?.map((o) => <article key={o.orderId} className={CARD}><OrderInfo order={o} /></article>)}
            {tab === "servicios" && reservations?.map((r) => (
              <article key={r.reservationId} className={CARD}>
                <ReservationInfo reservation={r} />
                {r.status === "pendiente_anticipo" && <Deposit reservation={r} />}
              </article>
            ))}
            {list.length === 0 && (
              <EmptyText>
                {{ cursos: "Aún no tienes solicitudes de cursos", productos: "Aún no tienes órdenes de productos", servicios: "Aún no tienes reservaciones de servicios" }[tab]}
              </EmptyText>
            )}
          </CardGrid>
        )}
      </main>
      <BottomNav current="orders" />
    </div>
  );
}

export function CardGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,460px),1fr))] items-start py-2">{children}</div>;
}

function Deposit({ reservation: r }: { reservation: Reservation }) {
  const { settings } = useStore();
  const onSend = () => {
    // Igual que en Android: abre el chat sin mensaje e intenta pasar la cita a "pendiente".
    // Laura es quien la autoriza; si las reglas no permiten el cambio, sigue en espera de anticipo.
    window.open(waLink(settings.whatsapp), "_blank", "noopener,noreferrer");
    setReservationStatus(r.reservationId, "pendiente").catch((e) => console.warn("La cita sigue en espera de anticipo", e));
  };
  return (
    <div className="mt-3 rounded-2xl bg-[#FBF0D9] p-3.5">
      <p className="mb-2 text-[13px] text-[#6B5A2E]">Para confirmar tu cita realiza el anticipo y envía tu comprobante.</p>
      {r.deposit > 0 && <div className="text-[16px] font-bold">Anticipo: {money(r.deposit)}</div>}
      <BankDetails />
      <button type="button" onClick={onSend} className="mt-2.5 h-11 w-full rounded-xl bg-rose font-bold text-white">Enviar comprobante</button>
    </div>
  );
}
