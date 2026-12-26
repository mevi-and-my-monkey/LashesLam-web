// Mismas reglas que InputValidator en Android. El nombre además admite acentos y ñ.

export function validateName(v: string) {
  if (!v.trim()) return "El nombre no puede estar vacío";
  return /^[\p{L}\p{M}'. -]+$/u.test(v) ? "" : "El nombre no debe contener caracteres especiales";
}
export function validateEmail(v: string) {
  if (!v.trim()) return "El correo no puede estar vacío";
  return /^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$/.test(v.trim()) ? "" : "Correo inválido";
}
export function validatePassword(v: string) {
  if (!v) return "La contraseña no puede estar vacía";
  return /^(?=.*[A-Z])(?=.*\d).{8,}$/.test(v) ? "" : "Debe tener al menos 8 caracteres, una mayúscula y un número";
}
export function validatePhone(v: string) {
  if (!v.trim()) return "El teléfono no puede estar vacío";
  return /^\d{10}$/.test(v) ? "" : "Debe tener exactamente 10 dígitos numéricos";
}

export type Address = { street: string; ext: string; int: string; suburb: string; city: string; cp: string };
export const EMPTY_ADDRESS: Address = { street: "", ext: "", int: "", suburb: "", city: "", cp: "" };

const ALNUM = /^[0-9A-Za-z]+$/;
export function validateAddress(a: Address): Partial<Record<keyof Address, string>> {
  const errors: Partial<Record<keyof Address, string>> = {};
  if (a.street.trim().length < 3) errors.street = "Ingresa un nombre de calle válido";
  if (!ALNUM.test(a.ext.trim())) errors.ext = "Obligatorio, solo letras y números";
  if (a.int.trim() && !ALNUM.test(a.int.trim())) errors.int = "Solo se permiten letras y números";
  if (a.suburb.trim().length < 3) errors.suburb = "Ingresa una colonia válida";
  if (a.city.trim().length < 3) errors.city = "Ingresa un nombre de ciudad válido";
  if (!/^\d{5}$/.test(a.cp.trim())) errors.cp = "Debe tener exactamente 5 números";
  return errors;
}

/** Formato compartido con las apps: "Calle #Ext, Int. X, Colonia, Ciudad, CP 12345". */
export function formatAddress(a: Address) {
  const clean = (s: string) => s.replaceAll(",", " ").trim();
  return [
    `${clean(a.street)} #${clean(a.ext)}`,
    ...(a.int.trim() ? [`Int. ${clean(a.int)}`] : []),
    clean(a.suburb),
    clean(a.city),
    `CP ${clean(a.cp)}`,
  ].join(", ");
}

export function parseAddress(text: string): Address {
  const result = { ...EMPTY_ADDRESS };
  const [first = "", ...rest] = text.split(",").map((s) => s.trim());
  const hash = first.indexOf("#");
  result.street = hash < 0 ? first : first.slice(0, hash).trim();
  result.ext = hash < 0 ? "" : first.slice(hash + 1).trim();
  for (const part of rest) {
    if (/^Int\./i.test(part)) result.int = part.slice(4).trim();
    else if (/^CP\b/i.test(part)) result.cp = part.slice(2).trim();
    else if (!result.suburb) result.suburb = part;
    else if (!result.city) result.city = part;
  }
  return result;
}
