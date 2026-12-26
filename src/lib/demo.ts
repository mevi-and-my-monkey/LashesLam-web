// Datos de demostración de la clienta (usuaria, carrito, favoritos y órdenes), tomados del diseño.
// Se reemplazarán por Firebase Auth y Firestore.

export const DEMO_USER = {
  name: "María Fernanda",
  email: "maria.fernanda@correo.com",
  phone: "55 1234 5678",
  address: "Av. Juárez 120, Col. Centro, Iguala, Gro.",
};

export const DEMO_FAVORITES: Record<string, boolean> = { c1: true, p1: true, s2: true };
export const DEMO_CART: Record<string, number> = { p1: 2, p3: 1 };

export type CourseStatus = "solicitar" | "pendiente" | "aceptado";
export const DEMO_COURSE_STATUS: Record<string, CourseStatus> = { c2: "pendiente", c3: "aceptado" };

export type OrderStatus =
  | "pendiente_anticipo" | "agendado" | "cancelado" | "preparando"
  | "enviado" | "finalizado" | "pendiente" | "aceptado";

export const STATUS_STYLE: Record<OrderStatus, { label: string; className: string }> = {
  pendiente_anticipo: { label: "Pendiente de anticipo", className: "bg-[#FBF0D9] text-[#8C5F14]" },
  agendado: { label: "Agendado", className: "bg-[#E8F0E5] text-[#4E7044]" },
  cancelado: { label: "Cancelado", className: "bg-[#F7E4E6] text-[#B23A48]" },
  preparando: { label: "En preparación", className: "bg-[#FBF0D9] text-[#8C5F14]" },
  enviado: { label: "Enviado", className: "bg-[#E1EDF7] text-[#2A6DB0]" },
  finalizado: { label: "Completado", className: "bg-[#E8F0E5] text-[#4E7044]" },
  pendiente: { label: "Pendiente", className: "bg-[#FAF3E7] text-[#8B7355]" },
  aceptado: { label: "Confirmado", className: "bg-[#E8F0E5] text-[#4E7044]" },
};

export const DEMO_RESERVATIONS: {
  number: string; title: string; price: number; when: string; status: OrderStatus; deposit: number;
}[] = [
  { number: "#R-1038", title: "PESTAÑAS HÍBRIDAS", price: 750, when: "Vie 18 Dic · 11:30 h · 2 h", status: "pendiente_anticipo", deposit: 200 },
  { number: "#R-1021", title: "LAMINADO DE CEJAS", price: 400, when: "Mar 1 Dic · 16:30 h · 1 h", status: "agendado", deposit: 0 },
];

export const DEMO_PRODUCT_ORDERS: {
  number: string; total: number; date: string; lines: string[]; delivery: string; address: string; status: OrderStatus;
}[] = [
  { number: "#P-2018", total: 680, date: "04/12/2026", lines: ["2 x Kit de limpieza para extensiones", "1 x Peine y cepillo de pestañas"], delivery: "Envío a domicilio", address: DEMO_USER.address, status: "enviado" },
  { number: "#P-1990", total: 450, date: "22/11/2026", lines: ["1 x Adhesivo profesional"], delivery: "Recoger en tienda", address: "", status: "finalizado" },
];
