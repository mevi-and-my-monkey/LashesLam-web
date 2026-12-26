const GREEN = "bg-[#E8F0E5] text-[#4E7044]";
const AMBER = "bg-[#FBF0D9] text-[#8C5F14]";
const BEIGE = "bg-[#FAF3E7] text-[#8B7355]";
const GRAY = "bg-[#EDEDED] text-[#5B5B5B]";

export const STATUS_STYLE: Record<string, { label: string; className: string }> = {
  pendiente_anticipo: { label: "Pendiente de anticipo", className: AMBER },
  pendiente: { label: "Pendiente", className: BEIGE },
  agendado: { label: "Agendado", className: GREEN },
  cancelado: { label: "Cancelado", className: "bg-[#F7E4E6] text-[#B23A48]" },
  preparando: { label: "En preparación", className: AMBER },
  enviado: { label: "Enviado", className: "bg-[#E1EDF7] text-[#2A6DB0]" },
  entregado: { label: "Entregado", className: GREEN },
  finalizado: { label: "Completado", className: GREEN },
  /** Órdenes antiguas de productos. */
  aceptado: { label: "Completado", className: GREEN },
  confirmado: { label: "Confirmado", className: GREEN },
  archivado: { label: "Archivado", className: GRAY },
};
