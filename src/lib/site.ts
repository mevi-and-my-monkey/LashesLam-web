export const WHATSAPP_NUMBER = "525514023853";

export const SOCIAL = {
  instagram: "#",
  facebook: "#",
};

export const NAV_LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/servicios", label: "Servicios" },
  { href: "/cursos", label: "Cursos" },
  { href: "/tienda", label: "Tienda" },
] as const;

export function waLink(text: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
