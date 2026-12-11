import type { ReactNode } from "react";
import type { Tone } from "@/lib/catalog";

const TONES: Record<Tone, string> = {
  rose: "bg-[#f6dede] text-[#9c6a6a]",
  plum: "bg-[#e9d9f0] text-[#7d5ba6]",
  gold: "bg-[#f6e2c9] text-[#9c7a3a]",
  pink: "bg-[#faccce] text-[#b5586a]",
};

/** Espacio reservado para una foto. Se reemplazará por <Image> cuando haya fotos reales. */
export function PhotoPlaceholder({
  tone,
  label,
  className = "",
}: {
  tone: Tone;
  label: string;
  className?: string;
}) {
  return (
    <div
      className={`flex items-center justify-center p-3 text-center font-mono text-xs ${TONES[tone]} ${className}`}
    >
      {label}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <header className="mb-10">
      <p className="mb-3 text-sm font-bold uppercase tracking-[0.14em] text-gold">{eyebrow}</p>
      <h1 className="mb-3 font-serif text-[clamp(32px,4.5vw,52px)] font-semibold italic leading-tight text-ink">
        {title}
      </h1>
      {subtitle && <p className="max-w-[560px] text-base text-body">{subtitle}</p>}
    </header>
  );
}

export function Section({ children, narrow = false }: { children: ReactNode; narrow?: boolean }) {
  return (
    <section
      className={`mx-auto w-full px-5 py-14 sm:px-8 ${narrow ? "max-w-[840px]" : "max-w-[1320px]"}`}
    >
      {children}
    </section>
  );
}

export function WhatsAppButton({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`rounded-full text-center font-bold transition-opacity hover:opacity-90 ${className}`}
    >
      {children}
    </a>
  );
}
