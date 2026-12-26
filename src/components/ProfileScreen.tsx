"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { AddressFields } from "@/components/AddressFields";
import { Icon } from "@/components/icons";
import { GuestNotice, useStore } from "@/components/store";
import { BottomNav, ConfirmDialog, Field, INPUT, Loading, OUTLINE, PRIMARY, Sheet, UserPhoto } from "@/components/ui";
import { saveProfileField, saveProfilePhoto, signOut } from "@/lib/data";
import { errorMessage } from "@/lib/firebase";
import { formatAddress, parseAddress, validateAddress, validatePhone } from "@/lib/validation";

type Editing = "address" | "phone";

export function ProfileScreen() {
  const router = useRouter();
  const { dark, isAdmin, isGuest, profile, ready, toggleDark, toast, uid } = useStore();
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const closeEdit = useCallback(() => setEditing(null), []);
  const closeLogout = useCallback(() => setLoggingOut(false), []);

  const run = async (action: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try {
      await action();
      toast(done);
      setEditing(null);
    } catch (e) {
      toast(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  const save = (value: string) => {
    if (!uid || !editing) return;
    run(() => saveProfileField(uid, editing, value), editing === "address" ? "Dirección actualizada exitosamente" : "Teléfono actualizado exitosamente");
  };

  const options = [
    { icon: "ic_location", label: "Editar dirección", onClick: () => setEditing("address") },
    { icon: "ic_phone", label: "Editar teléfono", onClick: () => setEditing("phone") },
    { icon: "ic_favorite", label: "Favoritos", onClick: () => router.push("/favoritos"), hidden: isAdmin },
    { icon: "ic_orders", label: isAdmin ? "Solicitudes" : "Órdenes", onClick: () => router.push("/ordenes") },
    { icon: "ic_inscripciones", label: "Inscripciones", onClick: () => router.push("/admin/inscripciones"), hidden: !isAdmin },
  ].filter((o) => !o.hidden);

  return (
    <div className="pb-[130px]">
      <header className="flex flex-col items-center bg-linear-to-b from-hot to-hot-light px-4 py-8 text-center text-[14px] text-black">
        <div className="relative size-[120px]">
          <UserPhoto src={profile?.photo} size={116} className="size-[120px]" />
          {uid && (
            <label className="absolute bottom-0 right-0 flex size-9 cursor-pointer items-center justify-center rounded-full bg-rose text-white focus-within:outline-2">
              <Icon name="edit" size={18} />
              <input type="file" accept="image/*" aria-label="Editar foto de perfil" disabled={busy} className="sr-only" onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) run(() => saveProfilePhoto(uid, file), "Foto actualizada exitosamente");
              }} />
            </label>
          )}
        </div>
        <h1 className="title mt-2 text-[26px] font-bold">{isGuest ? "Invitada" : profile?.name}</h1>
        {profile && (
          <>
            <div className="mt-1.5 rounded-xl bg-white/20 px-4 py-1.5">{profile.email}</div>
            <div className="mt-2">Teléfono: {profile.phone || "Sin registrar"}</div>
            <div className="mt-2 px-8">Dirección: {profile.address || "Sin registrar"}</div>
          </>
        )}
        {busy && <Loading className="mt-2 h-10" />}
      </header>

      <main className="mx-auto max-w-[640px] px-5 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Icon name="moon" className="text-rose" />
            <span className="text-[18px] text-page-text">Modo oscuro</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={dark}
            aria-label="Modo oscuro"
            onClick={toggleDark}
            className={`relative h-8 w-[52px] rounded-2xl border-2 ${dark ? "border-rose bg-rose" : "border-hint bg-[#FEEEEE]"}`}
          >
            <span className={`absolute top-1/2 -translate-y-1/2 rounded-full transition-all ${dark ? "left-[22px] size-6 bg-white" : "left-1.5 size-4 bg-hint"}`} />
          </button>
        </div>

        {!ready && <Loading />}
        {isGuest && <GuestNotice text="Inicia sesión para ver tu perfil, tus órdenes y tus favoritos." />}
        {profile && <>
        <h2 className="title mb-4 mt-6 text-[22px] font-bold text-page-text">Cuenta</h2>
        <div className="flex flex-col gap-3">
          {options.map((o) => (
            <button key={o.label} type="button" onClick={o.onClick} className="flex h-12 w-full items-center gap-3 rounded-xl border border-[#D7C1C4] px-4 text-left">
              <Image src={`/assets/${o.icon}.webp`} alt="" width={28} height={28} />
              <span className="text-[14px] text-page-text">{o.label}</span>
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setLoggingOut(true)} className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-hot font-medium text-white">
          <Image src="/assets/ic_logout.webp" alt="" width={24} height={24} />
          Cerrar sesión
        </button>
        </>}
      </main>

      <BottomNav current="profile" />

      {editing && profile && <EditSheet field={editing} initial={profile[editing]} busy={busy} onClose={closeEdit} onSave={save} />}
      {loggingOut && <ConfirmDialog text="¿Estás segura de que quieres cerrar sesión?" onClose={closeLogout} onConfirm={() => { setLoggingOut(false); signOut().then(() => router.push("/"), (e) => toast(errorMessage(e))); }} />}
    </div>
  );
}

function EditSheet({ field, initial, busy, onClose, onSave }: { field: Editing; initial: string; busy: boolean; onClose: () => void; onSave: (v: string) => void }) {
  const [phone, setPhone] = useState(initial);
  const [address, setAddress] = useState(() => parseAddress(field === "address" ? initial : ""));
  const [showErrors, setShowErrors] = useState(false);
  const title = field === "address" ? "Editar dirección" : "Editar teléfono";
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const invalid = field === "phone" ? validatePhone(phone) : Object.keys(validateAddress(address)).length > 0;
    if (invalid) setShowErrors(true);
    else onSave(field === "phone" ? phone : formatAddress(address));
  };
  return (
    <Sheet label={title} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <h2 className="title mb-4 text-[22px] font-bold">{title}</h2>
        {field === "phone" ? (
          <Field label="Teléfono" error={showErrors ? validatePhone(phone) : ""}>
            <input type="tel" autoFocus autoComplete="tel-national" inputMode="numeric" maxLength={10} value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} className={INPUT} />
          </Field>
        ) : (
          <AddressFields value={address} onChange={setAddress} showErrors={showErrors} />
        )}
        <div className="mt-5 flex gap-3">
          <button type="button" onClick={onClose} className={`${OUTLINE} h-[50px] flex-1`}>Cancelar</button>
          <button type="submit" disabled={busy} className={`${PRIMARY} h-[50px] flex-1 disabled:opacity-60`}>Guardar</button>
        </div>
      </form>
    </Sheet>
  );
}
