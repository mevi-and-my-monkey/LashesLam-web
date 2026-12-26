/** $1,500.00 */
export const money = (n: number) =>
  "$" + n.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** $1,500 */
export const moneyShort = (n: number) => "$" + n.toLocaleString("es-MX", { maximumFractionDigits: 2 });

/** Las apps guardan solo el primer nombre en pedidos, citas y solicitudes. */
export const firstName = (name: string) => name.trim().split(" ")[0];

/** 2 → "2 h", 1.5 → "1 h 30", 0.5 → "30 min" */
export function durationLabel(hours: number) {
  const total = Math.round(hours * 60);
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h && m) return `${h} h ${m}`;
  return h ? `${h} h` : `${m} min`;
}

export const DAY_NAMES = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
export const MONTHS = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

const pad = (n: number) => String(n).padStart(2, "0");
/** yyyy-MM-dd en hora local. */
export const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** "2026-06-19" → Date local. */
export const fromIso = (iso: string) => new Date(`${iso}T00:00:00`);
/** "19/06/2026" → "2026-06-19" (vacío si no es una fecha). */
export function dmyToIso(dmy: string) {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(dmy.trim());
  return m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : "";
}
export const isoToDmy = (iso: string) => iso.split("-").reverse().join("/");
/** "19/12/2026" → "19 Diciembre, 2026" */
export function longDate(dmy: string) {
  const iso = dmyToIso(dmy);
  if (!iso) return dmy;
  const d = fromIso(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${d.getFullYear()}`;
}
export const timestampDate = (ms: number) => {
  const d = new Date(ms);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
};
