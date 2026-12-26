"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AvailabilityEditor } from "@/components/AvailabilityEditor";
import { Chips } from "@/components/Chips";
import { CARD, CardGrid, CourseInfo, OrderInfo, ReservationInfo } from "@/components/OrdersScreen";
import { useStore } from "@/components/store";
import { ConfirmDialog, EmptyText, OUTLINE } from "@/components/ui";
import { acceptOrder, approveCourseRequest, occupyScheduledSlots, rejectCourseRequest, setOrderStatus, setReservationStatus } from "@/lib/data";
import { errorMessage } from "@/lib/firebase";
import { money } from "@/lib/format";
import { waLink } from "@/lib/links";
import type { ProductOrder, Reservation } from "@/lib/types";

const GREEN = "bg-[#4E7044]";
const RED = "bg-[#B23A48]";
const BLACK = "bg-ink";

function Action({ label, color, disabled, onClick }: { label: string; color: string; disabled?: boolean; onClick: () => void }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick} className={`min-h-10 flex-1 rounded-xl px-3 text-[14px] font-bold text-white disabled:opacity-50 ${color}`}>
      {label}
    </button>
  );
}

/** Ejecuta una acción a la vez y avisa cómo terminó. La lista se actualiza sola. */
function useAction() {
  const { toast } = useStore();
  const [busy, setBusy] = useState(false);
  const run = async (action: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try {
      await action();
      toast(done);
    } catch (e) {
      toast(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  return { busy, run };
}

function Client({ name, email, phone }: { name: string; email: string; phone?: string }) {
  return (
    <div className="mb-2 border-b border-[#f0e3df] pb-2 text-[13px]">
      <div className="font-bold">{name || "Sin nombre"}</div>
      <div className="break-all text-muted">{[email, phone].filter(Boolean).join(" · ")}</div>
    </div>
  );
}

export function AdminCourses() {
  const { courseRequests = [] } = useStore();
  const { busy, run } = useAction();
  const [rejecting, setRejecting] = useState<string | null>(null);
  const close = useCallback(() => setRejecting(null), []);
  const target = courseRequests.find((c) => c.requestId === rejecting);
  return (
    <CardGrid>
      {courseRequests.length === 0 && <EmptyText>No hay solicitudes de cursos pendientes.</EmptyText>}
      {courseRequests.map((c) => (
        <article key={c.requestId} className={CARD}>
          <Client name={c.nameUser} email={c.emailUser} />
          <CourseInfo request={c} />
          <div className="mt-3 flex gap-2">
            <Action label="Aprobar" color={GREEN} disabled={busy} onClick={() => run(() => approveCourseRequest(c.requestId), "Solicitud aprobada")} />
            <Action label="Rechazar" color={RED} disabled={busy} onClick={() => setRejecting(c.requestId)} />
          </div>
        </article>
      ))}
      {target && (
        <ConfirmDialog
          text={`¿Rechazar la solicitud de ${target.nameUser}?`}
          confirm="Rechazar"
          onClose={close}
          onConfirm={() => { close(); run(() => rejectCourseRequest(target), "Solicitud rechazada"); }}
        />
      )}
    </CardGrid>
  );
}

const ORDER_FILTERS = [
  { id: "todos", name: "Todos" },
  { id: "pendiente", name: "Pendiente", statuses: ["pendiente"] },
  { id: "proceso", name: "En proceso", statuses: ["preparando", "enviado"] },
  { id: "completado", name: "Completado", statuses: ["finalizado", "entregado", "aceptado"] },
  { id: "archivado", name: "Archivado", statuses: ["archivado"] },
];
const RESERVATION_FILTERS = [
  { id: "todos", name: "Todos" },
  { id: "anticipo", name: "Anticipo", statuses: ["pendiente_anticipo"] },
  { id: "pendiente", name: "Pendiente", statuses: ["pendiente"] },
  { id: "agendado", name: "Agendado", statuses: ["agendado"] },
  { id: "cancelado", name: "Cancelado", statuses: ["cancelado"] },
  { id: "archivado", name: "Archivado", statuses: ["archivado"] },
];
/** "Todos" muestra las activas, sin las archivadas. */
function applyFilter<T extends { status: string }>(items: T[], filters: { id: string; statuses?: string[] }[], id: string) {
  const statuses = filters.find((f) => f.id === id)?.statuses;
  return items.filter((i) => (statuses ? statuses.includes(i.status) : i.status !== "archivado"));
}

export function AdminOrders() {
  const { orders = [] } = useStore();
  const { busy, run } = useAction();
  const [filter, setFilter] = useState("todos");
  const visible = applyFilter(orders, ORDER_FILTERS, filter);

  /** Siguiente paso de la orden, según cómo se entrega. */
  const next = (o: ProductOrder) => {
    const delivery = o.deliveryType === "domicilio";
    if (o.status === "pendiente") {
      return delivery
        ? { label: "Aceptar y preparar", action: () => acceptOrder(o.orderId, "preparando"), done: "Orden en preparación" }
        : { label: "Completar", action: () => acceptOrder(o.orderId, "finalizado"), done: "Orden completada" };
    }
    if (o.status === "preparando") return { label: "Marcar enviado", action: () => setOrderStatus(o.orderId, "enviado"), done: "Orden enviada" };
    if (o.status === "enviado") return { label: "Marcar entregado", action: () => setOrderStatus(o.orderId, "entregado"), done: "Orden entregada" };
    return null;
  };

  return (
    <>
      <Chips options={ORDER_FILTERS} value={filter} onChange={setFilter} />
      <CardGrid>
        {visible.length === 0 && <EmptyText>No hay órdenes en esta sección.</EmptyText>}
        {visible.map((o) => {
          const step = next(o);
          return (
            <article key={o.orderId} className={CARD}>
              <Client name={o.nameUser} email={o.emailUser} />
              <OrderInfo order={o} />
              {o.status !== "archivado" && (
                <div className="mt-3 flex gap-2">
                  {step && <Action label={step.label} color={GREEN} disabled={busy} onClick={() => run(step.action, step.done)} />}
                  <Action label="Archivar" color={BLACK} disabled={busy} onClick={() => run(() => setOrderStatus(o.orderId, "archivado"), "Orden archivada")} />
                </div>
              )}
            </article>
          );
        })}
      </CardGrid>
    </>
  );
}

export function AdminReservations() {
  const { reservations = [], toast } = useStore();
  const { busy, run } = useAction();
  const [filter, setFilter] = useState("todos");
  const [editing, setEditing] = useState(false);
  const close = useCallback(() => setEditing(false), []);
  const visible = applyFilter(reservations, RESERVATION_FILTERS, filter);
  const change = (r: Reservation, status: "agendado" | "cancelado" | "archivado", done: string) => run(() => setReservationStatus(r, status), done);

  // Una vez por visita: pone al día los horarios de citas ya agendadas.
  const current = useRef(reservations);
  useEffect(() => {
    occupyScheduledSlots(current.current).catch((e) => toast(errorMessage(e, "No se pudieron actualizar los horarios ocupados")));
  }, [toast]);

  return (
    <>
      <div className="px-4 pt-3">
        <button type="button" onClick={() => setEditing(true)} className={`${OUTLINE} h-12 w-full max-w-[460px]`}>Gestionar días y horarios</button>
      </div>
      <Chips options={RESERVATION_FILTERS} value={filter} onChange={setFilter} />
      <CardGrid>
        {visible.length === 0 && <EmptyText>No hay citas en esta sección.</EmptyText>}
        {visible.map((r) => {
          const waiting = r.status === "pendiente_anticipo";
          return (
            <article key={r.reservationId} className={CARD}>
              <Client name={r.nameUser} email={r.emailUser} phone={r.phoneUser} />
              <ReservationInfo reservation={r} />
              {waiting && <p className="mt-2 text-[13px] text-[#8C5F14]">Anticipo: {money(r.deposit)} · La clienta aún no envía su comprobante.</p>}
              {(waiting || r.status === "pendiente") && (
                <div className="mt-3 flex gap-2">
                  <Action label="Aceptar" color={GREEN} disabled={busy} onClick={() => change(r, "agendado", "Cita agendada")} />
                  <Action label="Rechazar" color={RED} disabled={busy} onClick={() => change(r, "cancelado", "Cita cancelada")} />
                </div>
              )}
              {r.status !== "archivado" && (
                <div className="mt-2 flex gap-2">
                  {waiting && (
                    <Action
                      label={r.phoneUser ? "WhatsApp" : "Sin teléfono"}
                      color="bg-[#1B8A45]"
                      disabled={!r.phoneUser}
                      onClick={() => window.open(waLink(r.phoneUser), "_blank", "noopener,noreferrer")}
                    />
                  )}
                  <Action label="Archivar" color={BLACK} disabled={busy} onClick={() => change(r, "archivado", "Cita archivada")} />
                </div>
              )}
            </article>
          );
        })}
      </CardGrid>
      {editing && <AvailabilityEditor onClose={close} />}
    </>
  );
}
