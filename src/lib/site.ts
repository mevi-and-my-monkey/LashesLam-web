export const WHATSAPP_NUMBER = "525514023853";

export const SOCIAL = {
  instagram: "#",
  facebook: "#",
};

/** Muestra los controles de administradora (equivale a "modoAdmin" en el diseño). Solo es visual, no da permisos. */
export const IS_ADMIN = process.env.NEXT_PUBLIC_MODO_ADMIN === "true";

export const SHIPPING_COST = 80;

/** Cuenta para anticipos. La CLABE es la de ejemplo del diseño: cambiar por la real antes de publicar. */
export const BANK = {
  name: "BBVA",
  holder: "Laura Mejía",
  clabe: "012 180 0000 0000 0000",
};

export function waLink(text: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
