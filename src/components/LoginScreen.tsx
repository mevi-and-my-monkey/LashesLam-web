"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { Icon, type IconName } from "@/components/icons";
import { OUTLINE, PRIMARY, Sheet } from "@/components/ui";

const REGISTER_FIELDS = [
  { label: "Nombre completo", type: "text", autoComplete: "name" },
  { label: "Correo electrónico", type: "email", autoComplete: "email" },
  { label: "Teléfono", type: "tel", autoComplete: "tel" },
  { label: "Contraseña", type: "password", autoComplete: "new-password" },
  { label: "Confirmar contraseña", type: "password", autoComplete: "new-password" },
];

/** Pantalla visual: todavía no valida nada. Aquí se conectará Firebase Auth. */
export function LoginScreen() {
  const router = useRouter();
  const [sheet, setSheet] = useState<"login" | "register" | null>(null);
  const close = useCallback(() => setSheet(null), []);
  const enter = () => router.push("/");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    enter();
  };

  return (
    <main className="relative flex min-h-screen flex-col items-center overflow-hidden">
      <svg viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true" className="absolute left-0 top-0 h-[46vh] w-full">
        <defs>
          <linearGradient id="wave-big" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FEF0F2" /><stop offset="1" stopColor="#FADADD" /></linearGradient>
          <linearGradient id="wave-small" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FADADD" /><stop offset="1" stopColor="#E8A0B2" /></linearGradient>
        </defs>
        <path d="M0 0 H400 V187 Q200 287 0 187 Z" fill="url(#wave-big)" />
        <path d="M0 0 H400 V200 Q200 300 0 200 Z" fill="url(#wave-small)" opacity="0.85" />
      </svg>
      <div className="relative flex w-full max-w-[440px] flex-col items-center gap-[18px] px-6 pb-10 pt-[9vh]">
        <Image src="/assets/logo_lashes.webp" alt="Logo LashesLam" width={1536} height={1024} sizes="220px" priority className="h-auto w-[220px] max-w-[70%]" />
        <h1 className="title mb-1.5 mt-[18vh] text-[32px] font-bold text-page-text">¡Bienvenida!</h1>
        <button type="button" onClick={() => setSheet("login")} className={`${PRIMARY} h-[52px] w-full text-[16px]`}>Iniciar sesión</button>
        <button type="button" onClick={() => setSheet("register")} className={`${OUTLINE} h-[52px] w-full text-[16px]`}>Registrarse</button>
        <div className="flex w-full items-center gap-2.5 text-[14px] text-hint">
          <div className="h-px flex-1 bg-field" />
          <span>Continuar con</span>
          <div className="h-px flex-1 bg-field" />
        </div>
        <button type="button" onClick={enter} className="flex h-[52px] w-full items-center justify-center gap-2.5 rounded-full border border-field bg-white text-[15px] font-medium transition hover:brightness-97">
          <Image src="/assets/ic_google.webp" alt="" width={22} height={22} />
          Acceder con Google
        </button>
        <p className="mt-3 text-[12px] text-hint">LashesLam by Mevi</p>
      </div>

      {sheet === "login" && (
        <Sheet label="Iniciar sesión" onClose={close}>
          <form onSubmit={submit}>
            <h2 className="title mb-4 text-center text-[26px] font-bold">Iniciar sesión</h2>
            <IconField icon="mail" label="Correo electrónico" placeholder="Correo" type="email" autoComplete="email" />
            <div className="h-3" />
            <IconField icon="lock" label="Contraseña" placeholder="Contraseña" type="password" autoComplete="current-password" />
            <button type="submit" className={`${PRIMARY} mt-5 h-[52px] w-full text-[16px]`}>Acceder</button>
            <p className="mt-3.5 text-center text-[12px] text-hint">LashesLam by Mevi</p>
          </form>
        </Sheet>
      )}

      {sheet === "register" && (
        <Sheet label="Crear cuenta" onClose={close}>
          <form onSubmit={submit}>
            <h2 className="title mb-4 text-center text-[26px] font-bold">Crear cuenta</h2>
            {REGISTER_FIELDS.map((f) => (
              <label key={f.label} className="mb-3 block">
                <span className="mb-1 block text-[13px] text-mauve">{f.label}</span>
                <input type={f.type} autoComplete={f.autoComplete} className="h-[52px] w-full rounded-xl border border-field px-3.5 text-[16px] outline-none focus:border-rose" />
              </label>
            ))}
            <div className="mt-2 flex gap-3">
              <button type="button" onClick={close} className={`${OUTLINE} h-[50px] flex-1`}>Cancelar</button>
              <button type="submit" className={`${PRIMARY} h-[50px] flex-1`}>Registrar</button>
            </div>
          </form>
        </Sheet>
      )}
    </main>
  );
}

function IconField({ icon, label, ...input }: { icon: IconName; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1 block text-[13px] text-mauve">{label}</span>
      <span className="flex h-14 items-center gap-2 rounded-xl border border-field px-3.5 focus-within:border-rose">
        <Icon name={icon} size={20} className="text-mauve" />
        <input {...input} className="min-w-0 flex-1 text-[16px] outline-none" />
      </span>
    </label>
  );
}
