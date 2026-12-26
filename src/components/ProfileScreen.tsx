"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { Avatar, Icon } from "@/components/icons";
import { useStore } from "@/components/store";
import { BottomNav, OUTLINE, PRIMARY, RoundButton, Sheet, useCloseOnEscape } from "@/components/ui";
import { DEMO_USER } from "@/lib/demo";

type Editing = "address" | "phone";

export function ProfileScreen({ isAdmin }: { isAdmin: boolean }) {
  const router = useRouter();
  const { phone, setPhone, address, setAddress, dark, toggleDark, toast } = useStore();
  const [editing, setEditing] = useState<Editing | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const closeEdit = useCallback(() => setEditing(null), []);
  const closeLogout = useCallback(() => setLoggingOut(false), []);

  const save = (value: string) => {
    if (editing === "address") {
      setAddress(value);
      toast("Dirección actualizada exitosamente");
    } else {
      setPhone(value);
      toast("Teléfono actualizado exitosamente");
    }
    setEditing(null);
  };

  const options = [
    { icon: "ic_location", label: "Editar dirección", onClick: () => setEditing("address") },
    { icon: "ic_phone", label: "Editar teléfono", onClick: () => setEditing("phone") },
    { icon: "ic_favorite", label: "Favoritos", onClick: () => router.push("/favoritos") },
    { icon: "ic_orders", label: "Órdenes", onClick: () => router.push("/ordenes") },
    ...(isAdmin ? [{ icon: "ic_inscripciones", label: "Inscripciones", onClick: () => router.push("/ordenes") }] : []),
  ];

  return (
    <div className="pb-[130px]">
      <header className="flex flex-col items-center bg-linear-to-b from-hot to-hot-light px-4 py-8 text-center text-[14px] text-black">
        <div className="relative size-[120px]">
          <Avatar size={116} className="size-[120px]" />
          <RoundButton icon="edit" label="Editar foto de perfil" iconSize={18} className="absolute bottom-0 right-0 size-9 bg-rose text-white" />
        </div>
        <h1 className="title mt-2 text-[26px] font-bold">{DEMO_USER.name}</h1>
        <div className="mt-1.5 rounded-xl bg-white/20 px-4 py-1.5">{DEMO_USER.email}</div>
        <div className="mt-2">Teléfono: {phone}</div>
        <div className="mt-2 px-8">Dirección: {address}</div>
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
      </main>

      <BottomNav current="profile" isAdmin={isAdmin} />

      {editing && <EditSheet field={editing} initial={editing === "address" ? address : phone} onClose={closeEdit} onSave={save} />}
      {loggingOut && <LogoutDialog onClose={closeLogout} onConfirm={() => router.push("/login")} />}
    </div>
  );
}

function EditSheet({ field, initial, onClose, onSave }: { field: Editing; initial: string; onClose: () => void; onSave: (v: string) => void }) {
  const [value, setValue] = useState(initial);
  const label = field === "address" ? "Dirección" : "Teléfono";
  const title = `Editar ${label.toLowerCase()}`;
  return (
    <Sheet label={title} onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); onSave(value.trim()); }}>
        <h2 className="title mb-4 text-[22px] font-bold">{title}</h2>
        <label className="block">
          <span className="mb-1 block text-[13px] text-mauve">{label}</span>
          <input
            type={field === "phone" ? "tel" : "text"}
            required
            autoFocus
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="h-[52px] w-full rounded-xl border border-field px-3.5 text-[16px] outline-none focus:border-rose"
          />
        </label>
        <div className="mt-5 flex gap-3">
          <button type="button" onClick={onClose} className={`${OUTLINE} h-[50px] flex-1`}>Cancelar</button>
          <button type="submit" className={`${PRIMARY} h-[50px] flex-1`}>Guardar</button>
        </div>
      </form>
    </Sheet>
  );
}

function LogoutDialog({ onClose, onConfirm }: { onClose: () => void; onConfirm: () => void }) {
  useCloseOnEscape(onClose);
  return (
    <>
      <div className="fixed inset-0 z-60 bg-black/35" onClick={onClose} />
      <div role="alertdialog" aria-modal="true" aria-label="Cerrar sesión" className="pointer-events-none fixed inset-0 z-70 flex items-center justify-center p-6">
        <div className="pointer-events-auto w-full max-w-[360px] rounded-3xl bg-white p-6 text-center shadow-[0_10px_30px_rgba(0,0,0,0.25)]">
          <Icon name="warning" size={48} className="mx-auto text-[#F2A33A]" />
          <p className="mb-5 mt-3 text-[16px]">¿Estás segura de que quieres cerrar sesión?</p>
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className={`${OUTLINE} h-[46px] flex-1`}>Cancelar</button>
            <button type="button" onClick={onConfirm} className={`${PRIMARY} h-[46px] flex-1`}>Aceptar</button>
          </div>
        </div>
      </div>
    </>
  );
}
