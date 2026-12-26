"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Fragment, useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { Avatar, Icon, type IconName } from "@/components/icons";
import { useStore } from "@/components/store";
import type { FavoriteType } from "@/lib/data";

export const HEADER = "rounded-b-3xl bg-linear-to-b from-hot to-hot-light";
export const PRIMARY = "rounded-full bg-rose font-bold text-white transition hover:brightness-97";
export const OUTLINE = "rounded-full border-[1.5px] border-rose bg-white font-bold text-rose-deep transition hover:brightness-97";

/** Foto de Firebase Storage; sin foto muestra un fondo rosa. */
export function Photo({
  src, alt = "", sizes = "100vw", fit = "cover", className = "",
}: { src?: string; alt?: string; sizes?: string; fit?: "cover" | "contain"; className?: string }) {
  const [failed, setFailed] = useState("");
  // Las vistas previas (blob:) y los emuladores (http:) no pasan por el optimizador.
  const show = src && src !== failed;
  return (
    <div className={`relative flex shrink-0 items-center justify-center overflow-hidden bg-[#f6dede] text-[#c98f97] ${className}`}>
      {show ? (
        <Image src={src} alt={alt} fill sizes={sizes} unoptimized={!src.startsWith("https:")} onError={() => setFailed(src)} className={fit === "cover" ? "object-cover" : "object-contain"} />
      ) : (
        <Icon name="star" size={24} />
      )}
    </div>
  );
}

/** Foto de perfil, o la silueta si no hay. */
export function UserPhoto({ src, size, className }: { src?: string; size: number; className: string }) {
  if (!src) return <Avatar size={size} className={className} />;
  return <Photo src={src} sizes={`${size}px`} className={`rounded-full ${className}`} />;
}

export function Loading({ className = "min-h-[40vh]" }: { className?: string }) {
  return (
    <div role="status" aria-label="Cargando" className={`flex items-center justify-center ${className}`}>
      <span className="size-9 animate-spin rounded-full border-4 border-rose/25 border-t-rose" />
    </div>
  );
}

export function EmptyText({ children }: { children: ReactNode }) {
  return <p className="col-span-full px-6 py-14 text-center text-hint">{children}</p>;
}

/** Detalle que ya no existe (o un enlace mal escrito). */
export function NotFoundNotice({ text }: { text: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-white px-6 text-center">
      <h1 className="title text-[28px] font-bold">{text}</h1>
      <Link href="/" className={`${PRIMARY} flex h-[50px] items-center px-8`}>Volver al inicio</Link>
    </div>
  );
}

/** Corazón de favoritos. `variant` cambia el aspecto según dónde se usa. */
export function FavoriteButton({
  id,
  type,
  variant,
  className = "",
}: {
  id: string;
  type: FavoriteType;
  variant: "course" | "bestSeller" | "product" | "detail";
  className?: string;
}) {
  const { favorites, toggleFavorite } = useStore();
  const active = favorites.includes(id);
  const box = {
    course: "size-10 bg-white/70",
    bestSeller: "size-[34px] bg-black/40",
    product: "size-9 bg-white/70",
    detail: "size-11 bg-[#FFD9DE] shadow-[0_2px_6px_rgba(0,0,0,0.2)]",
  }[variant];
  const size = { course: 24, bestSeller: 20, product: 22, detail: 22 }[variant];
  const color = active ? (variant === "detail" ? "text-rose" : "text-[#E53935]") : "text-white";

  return (
    <button
      type="button"
      aria-label={active ? "Quitar de favoritos" : "Agregar a favoritos"}
      aria-pressed={active}
      onClick={() => toggleFavorite(id, type)}
      className={`flex items-center justify-center rounded-full ${box} ${className}`}
    >
      <Icon
        name={variant === "course" && !active ? "heartOutline" : "heart"}
        size={size}
        className={color}
        outlined={variant === "product" || (variant === "course" && !active)}
      />
    </button>
  );
}

export function RoundButton({
  icon,
  label,
  onClick,
  className = "size-10 bg-white",
  iconSize = 20,
}: {
  icon: IconName;
  label: string;
  onClick?: () => void;
  className?: string;
  iconSize?: number;
}) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className={`flex shrink-0 items-center justify-center rounded-full ${className}`}>
      <Icon name={icon} size={iconSize} />
    </button>
  );
}

/** Regresa a la última lista visitada (inicio, favoritos, búsqueda…). */
export function useGoBack() {
  const router = useRouter();
  const { getLastList } = useStore();
  return () => router.push(getLastList());
}

/** Recuerda esta pantalla como destino de "Regresar". Solo se usa en pantallas de lista. */
export function RememberList() {
  const pathname = usePathname();
  const { setLastList } = useStore();
  useEffect(() => setLastList(pathname), [pathname, setLastList]);
  return null;
}

const NAV: { key: string; href: string; label: string; icon: IconName }[] = [
  { key: "home", href: "/", label: "Inicio", icon: "home" },
  { key: "favorites", href: "/favoritos", label: "Favoritos", icon: "heartOutline" },
  { key: "cart", href: "/carrito", label: "Carrito", icon: "cart" },
  { key: "orders", href: "/ordenes", label: "Ordenes", icon: "bag" },
  { key: "profile", href: "/perfil", label: "Perfil", icon: "profile" },
];

/** Navegación flotante inferior. */
export function BottomNav({ current }: { current: string }) {
  const { cartCount, isAdmin } = useStore();
  const items = NAV.filter((n) => !(isAdmin && (n.key === "favorites" || n.key === "cart")));
  return (
    <>
      <RememberList />
      <nav aria-label="Principal" className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
        <div className="pointer-events-auto flex h-20 w-full max-w-[560px] items-center justify-evenly rounded-3xl bg-nav shadow-[0_6px_18px_rgba(0,0,0,0.18)]">
          {items.map((n) => {
            const active = n.key === current;
            return (
              <Link
                key={n.key}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 py-2 ${active ? "font-bold text-rose" : "text-[#808080]"}`}
              >
                <span className={`relative flex rounded-full px-4 py-2 max-[380px]:px-3 ${active ? "bg-rose/15" : ""}`}>
                  <Icon name={n.icon} />
                  {n.key === "cart" && cartCount > 0 && (
                    <span className="absolute right-1.5 top-0.5 flex size-4 items-center justify-center rounded-full bg-rose text-[9px] font-bold text-white">
                      {cartCount > 9 ? "9+" : cartCount}
                    </span>
                  )}
                </span>
                <span className="text-[11px]">{n.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}

export type Tab = { key: string; label: string; count: number };

/** Encabezado con tarjeta y pestañas (Favoritos y Solicitudes). */
export function TabbedHeader({
  title,
  tabs,
  current,
  onSelect,
}: {
  title: string;
  tabs: Tab[];
  current: string;
  onSelect: (key: string) => void;
}) {
  const router = useRouter();
  const { profile } = useStore();
  return (
    <header className={`${HEADER} px-4 pb-3 pt-6`}>
      <div className="mx-auto max-w-[1180px]">
        <div className="flex items-center justify-between rounded-[28px] border border-white/70 bg-[rgba(255,193,227,0.92)] px-3.5 py-3 shadow-[0_10px_24px_rgba(0,0,0,0.12)]">
          <UserPhoto src={profile?.photo} size={38} className="size-10" />
          <h1 className="title text-[24px] font-bold">{title}</h1>
          <RoundButton icon="back" label="Regresar" onClick={() => router.push("/")} className="size-10 bg-white/70" />
        </div>
        <div className="flex flex-wrap gap-3 pt-3">
          {tabs.map((t) => {
            const active = t.key === current;
            return (
              <button
                key={t.key}
                type="button"
                aria-pressed={active}
                onClick={() => onSelect(t.key)}
                className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 shadow-[0_1px_4px_rgba(0,0,0,0.12)] ${active ? "bg-rose text-white" : "bg-white text-[#2D2D2D]"}`}
              >
                <span className="title text-[16px] font-bold">{t.label}</span>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${active ? "bg-white/20 text-white" : "bg-blush-soft text-rose-deep"}`}>
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}

export function QuantityStepper({ quantity, onChange, max }: { quantity: number; onChange: (n: number) => void; max: number | null }) {
  return (
    <div className="inline-flex items-center gap-2.5 rounded-full bg-blush p-0.5">
      <RoundButton icon="minus" label="Quitar uno" iconSize={16} className="size-8 bg-white text-rose-deep" onClick={() => onChange(Math.max(quantity - 1, 1))} />
      <span className="min-w-3.5 text-center font-bold">{quantity}</span>
      <RoundButton icon="plus" label="Agregar uno" iconSize={16} className="size-8 bg-rose text-white" onClick={() => onChange(max === null ? quantity + 1 : Math.min(quantity + 1, max))} />
    </div>
  );
}

/** Hoja inferior con fondo oscuro. */
export function Sheet({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  useCloseOnEscape(onClose);
  return (
    <>
      <div className="fixed inset-0 z-60 bg-black/35" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label={label} className="pointer-events-none fixed inset-x-0 bottom-0 z-70 flex justify-center">
        <div className="pointer-events-auto max-h-[90vh] w-full max-w-[560px] overflow-auto rounded-t-3xl bg-white px-6 pb-7 pt-3">
          <div className="mx-auto mb-4 h-1 w-8 rounded-sm bg-field" />
          {children}
        </div>
      </div>
    </>
  );
}

export function useCloseOnEscape(onClose: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
}

/** Datos bancarios para el anticipo (Remote Config). */
export function BankDetails() {
  const { toast, settings } = useStore();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(settings.clabe.replaceAll(" ", ""));
      toast("CLABE copiada");
    } catch {
      toast("No se pudo copiar la CLABE");
    }
  };
  return (
    <>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {[["Banco", settings.bank], ["Beneficiario", settings.beneficiary]].filter(([, v]) => v).map(([label, value]) => (
          <div key={label}>
            <div className="text-[11px] text-muted">{label}</div>
            <div className="text-[14px] font-bold">{value}</div>
          </div>
        ))}
      </div>
      {settings.clabe ? (
        <>
          <div className="mt-2 text-[11px] text-muted">CLABE interbancaria</div>
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-bold tracking-[0.04em]">{settings.clabe}</span>
            <button type="button" onClick={copy} className="p-1.5 text-[13px] font-bold text-rose-deep">Copiar</button>
          </div>
        </>
      ) : (
        <p className="mt-2 text-[13px] text-muted">Pide los datos de la cuenta por WhatsApp.</p>
      )}
    </>
  );
}

export function MoreInfo({ whatsappHref }: { whatsappHref: string }) {
  const { settings } = useStore();
  const links = [
    { label: "Facebook", href: settings.facebook, icon: "ic_facebook" },
    { label: "Instagram", href: settings.instagram, icon: "ic_instagram" },
    { label: "WhatsApp", href: whatsappHref, icon: "ic_whatsapp" },
  ];
  return (
    <>
      <p className="mb-3 mt-7 text-center text-[16px]">Solicita más información</p>
      <div className="flex justify-center gap-5">
        {links.map((l) => (
          <a
            key={l.label}
            href={l.href}
            aria-label={l.label}
            {...(l.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
            className="flex size-[50px] items-center justify-center rounded-full bg-rose"
          >
            <Image src={`/assets/${l.icon}.webp`} alt="" width={30} height={30} />
          </a>
        ))}
      </div>
    </>
  );
}

/** Pantalla de confirmación (pedido enviado / cita reservada). */
export function DoneScreen({ badge, title, text, children }: { badge: string; title: string; text: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 py-10 text-center">
      <div className="flex size-[88px] items-center justify-center rounded-full bg-white text-rose">
        <Icon name="check" size={40} />
      </div>
      <div className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-white/60 px-3.5 py-1.5 text-[12px] font-medium text-rose-deep">
        <Icon name="star" size={14} className="text-rose" />
        {badge}
      </div>
      <h1 className="title mb-3 mt-5 text-[32px] font-bold text-page-text">{title}</h1>
      <p className="max-w-[440px] text-muted">{text}</p>
      {children}
    </div>
  );
}

/** Pregunta antes de una acción importante. */
export function ConfirmDialog({ text, confirm = "Aceptar", busy = false, onClose, onConfirm }: {
  text: string; confirm?: string; busy?: boolean; onClose: () => void; onConfirm: () => void;
}) {
  useCloseOnEscape(onClose);
  return (
    <>
      <div className="fixed inset-0 z-60 bg-black/35" onClick={onClose} />
      <div role="alertdialog" aria-modal="true" aria-label={text} className="pointer-events-none fixed inset-0 z-70 flex items-center justify-center p-6">
        <div className="pointer-events-auto w-full max-w-[360px] rounded-3xl bg-white p-6 text-center shadow-[0_10px_30px_rgba(0,0,0,0.25)]">
          <Icon name="warning" size={48} className="mx-auto text-[#F2A33A]" />
          <p className="mb-5 mt-3 text-[16px]">{text}</p>
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className={`${OUTLINE} h-[46px] flex-1`}>Cancelar</button>
            <button type="button" disabled={busy} onClick={onConfirm} className={`${PRIMARY} h-[46px] flex-1 disabled:opacity-60`}>{confirm}</button>
          </div>
        </div>
      </div>
    </>
  );
}

export const INPUT = "h-[52px] w-full rounded-xl border border-field bg-white px-3.5 text-[16px] outline-none focus:border-rose";

/** Campo con etiqueta y mensaje de error. */
export function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <div className="mb-3">
      <label className="block">
        <span className="mb-1 block text-[13px] text-mauve">{label}</span>
        {children}
      </label>
      {error && <p className="mt-1 text-[12px] text-[#B23A48]">{error}</p>}
    </div>
  );
}

/**
 * Next conserva el estado de las páginas visitadas. En los flujos que deben empezar de cero
 * en cada visita (pedido, reserva, formularios), esto lo reinicia al salir.
 */
export function FreshOnVisit({ children }: { children: ReactNode }) {
  const [visit, setVisit] = useState(0);
  useLayoutEffect(() => () => setVisit((n) => n + 1), []);
  return <Fragment key={visit}>{children}</Fragment>;
}
