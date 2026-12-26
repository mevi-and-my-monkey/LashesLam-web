"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AddressFields } from "@/components/AddressFields";
import { Icon, type IconName } from "@/components/icons";
import { useStore } from "@/components/store";
import { Field, INPUT, OUTLINE, PRIMARY, Sheet } from "@/components/ui";
import { register, signIn, signInWithGoogle } from "@/lib/data";
import { errorMessage } from "@/lib/firebase";
import {
  EMPTY_ADDRESS, formatAddress, validateAddress, validateEmail, validateName, validatePassword, validatePhone,
} from "@/lib/validation";

const EMPTY = { name: "", email: "", phone: "", password: "", confirm: "" };
const REGISTER_FIELDS: { key: keyof typeof EMPTY; label: string; type: string; autoComplete: string }[] = [
  { key: "name", label: "Nombre completo", type: "text", autoComplete: "name" },
  { key: "email", label: "Correo electrónico", type: "email", autoComplete: "email" },
  { key: "phone", label: "Teléfono", type: "tel", autoComplete: "tel-national" },
  { key: "password", label: "Contraseña", type: "password", autoComplete: "new-password" },
  { key: "confirm", label: "Confirmar contraseña", type: "password", autoComplete: "new-password" },
];

export function LoginScreen() {
  const router = useRouter();
  const { getReturnPath, toast, uid } = useStore();
  const [sheet, setSheet] = useState<"login" | "register" | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [address, setAddress] = useState(EMPTY_ADDRESS);
  const [showErrors, setShowErrors] = useState(false);
  const [busy, setBusy] = useState(false);
  const close = useCallback(() => {
    setSheet(null);
    setShowErrors(false);
  }, []);

  // Al terminar (o si ya había sesión) regresa a donde estaba.
  useEffect(() => {
    if (uid && !busy) router.replace(getReturnPath());
  }, [uid, busy, router, getReturnPath]);

  const errors: Partial<Record<keyof typeof EMPTY, string>> = {
    name: validateName(form.name),
    email: validateEmail(form.email),
    phone: validatePhone(form.phone),
    password: validatePassword(form.password),
    confirm: form.confirm === form.password ? "" : "Las contraseñas no coinciden",
  };
  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await action();
    } catch (e) {
      const code = (e as { code?: string })?.code;
      if (code !== "auth/popup-closed-by-user" && code !== "auth/cancelled-popup-request") toast(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  const onLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password) return toast("Escribe tu correo y contraseña");
    run(() => signIn(form.email, form.password));
  };
  const onRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (Object.values(errors).some(Boolean) || Object.keys(validateAddress(address)).length) return setShowErrors(true);
    run(() => register({ ...form, address: formatAddress(address) }));
  };
  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [key]: key === "phone" ? e.target.value.replace(/\D/g, "").slice(0, 10) : e.target.value });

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
        <button type="button" disabled={busy} onClick={() => run(signInWithGoogle)} className="flex h-[52px] w-full items-center justify-center gap-2.5 rounded-full border border-field bg-white text-[15px] font-medium transition hover:brightness-97">
          <Image src="/assets/ic_google.webp" alt="" width={22} height={22} />
          Acceder con Google
        </button>
        <Link href="/" className="p-2 text-[15px] font-bold text-rose-deep">Continuar como invitada</Link>
        <p className="text-[12px] text-hint">LashesLam by Mevi</p>
      </div>

      {sheet === "login" && (
        <Sheet label="Iniciar sesión" onClose={close}>
          <form onSubmit={onLogin} noValidate>
            <h2 className="title mb-4 text-center text-[26px] font-bold">Iniciar sesión</h2>
            <IconField icon="mail" label="Correo electrónico" placeholder="Correo" type="email" autoComplete="email" value={form.email} onChange={set("email")} />
            <div className="h-3" />
            <IconField icon="lock" label="Contraseña" placeholder="Contraseña" type="password" autoComplete="current-password" value={form.password} onChange={set("password")} />
            <button type="submit" disabled={busy} className={`${PRIMARY} mt-5 h-[52px] w-full text-[16px] disabled:opacity-60`}>{busy ? "Accediendo…" : "Acceder"}</button>
            <p className="mt-3.5 text-center text-[12px] text-hint">LashesLam by Mevi</p>
          </form>
        </Sheet>
      )}

      {sheet === "register" && (
        <Sheet label="Crear cuenta" onClose={close}>
          <form onSubmit={onRegister} noValidate>
            <h2 className="title mb-4 text-center text-[26px] font-bold">Crear cuenta</h2>
            {REGISTER_FIELDS.map((f) => (
              <Field key={f.key} label={f.label} error={showErrors ? errors[f.key] : ""}>
                <input type={f.type} autoComplete={f.autoComplete} value={form[f.key]} onChange={set(f.key)} className={INPUT} />
              </Field>
            ))}
            <AddressFields value={address} onChange={setAddress} showErrors={showErrors} />
            <div className="mt-2 flex gap-3">
              <button type="button" onClick={close} className={`${OUTLINE} h-[50px] flex-1`}>Cancelar</button>
              <button type="submit" disabled={busy} className={`${PRIMARY} h-[50px] flex-1 disabled:opacity-60`}>{busy ? "Registrando…" : "Registrar"}</button>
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
