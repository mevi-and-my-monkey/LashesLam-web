import { dmyToIso, money } from "@/lib/format";
import type { Course, ProductOrder } from "@/lib/types";

/** Agrega la lada de México a números de 10 dígitos. */
export function waLink(phone: string, text?: string) {
  const digits = phone.replace(/\D/g, "");
  const number = digits.length === 10 ? `52${digits}` : digits;
  return `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export const courseMessage = (c: Course) =>
  `Hola, me gustaría recibir más información sobre el curso ${c.title.trim()}.\nHorario: ${c.start} - ${c.end}.\nFecha: ${c.date}.\n¡Gracias!`;

export const productMessage = (title: string, price: number) =>
  `Hola, me gustaría recibir más información sobre el producto ${title.trim()}.\nPrecio: ${money(price)}.\n¡Gracias!`;

export const orderMessage = (o: ProductOrder) =>
  [
    `Hola, soy ${o.nameUser} y quiero realizar el siguiente pedido:`,
    `Orden: #${o.orderNumber}`,
    "",
    ...o.items.map((i) => `• ${i.quantity} x ${i.title} — ${money(i.price * i.quantity)}`),
    "",
    `Subtotal: ${money(o.subtotal)}`,
    ...(o.shipping > 0 ? [`Envío: ${money(o.shipping)}`] : []),
    `Total: ${money(o.total)}`,
    ...(o.deliveryType === "domicilio" ? ["Entrega: Domicilio", `Dirección: ${o.address}`] : ["Entrega: Recoger en tienda"]),
    "",
    "¡Gracias!",
  ].join("\n");

export const mapsLink = (lat: number, lng: number) =>
  `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

export function calendarLink(c: Course) {
  const day = dmyToIso(c.date).replaceAll("-", "");
  const at = (t: string) => `${day}T${t.replace(":", "").padStart(4, "0")}00`;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: c.title.trim(),
    dates: `${at(c.start)}/${at(c.end)}`,
    ctz: "America/Mexico_City",
    location: c.location,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

export function reminderMail(s: { emailUser: string; nameUser: string; courseName: string; date: string; schedule: string; status: string }) {
  const body = [
    `Hola ${s.nameUser},`,
    "",
    "Te recordamos que estás inscrito(a) en el siguiente curso:",
    "",
    `Curso: ${s.courseName}`,
    `Fecha: ${s.date}`,
    `Horario: ${s.schedule}`,
    `Estado: ${s.status}`,
    "",
    "Si tienes alguna duda, puedes responder a este correo.",
    "",
    "Saludos,",
    "Equipo del curso",
  ].join("\r\n");
  return `mailto:${encodeURIComponent(s.emailUser)}?subject=${encodeURIComponent(`Recordatorio de tu curso: ${s.courseName}`)}&body=${encodeURIComponent(body)}`;
}
