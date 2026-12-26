"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { Icon } from "@/components/icons";
import { useStore } from "@/components/store";
import { ConfirmDialog, FavoriteButton, Loading, NotFoundNotice, Photo, PRIMARY, RoundButton, useGoBack } from "@/components/ui";
import { deleteItem } from "@/lib/data";
import { errorMessage } from "@/lib/firebase";
import { durationLabel, money } from "@/lib/format";
import type { Service } from "@/lib/types";

export function ServiceDetail() {
  const { id } = useParams<{ id: string }>();
  const { services } = useStore();
  if (!services) return <Loading className="min-h-screen bg-white" />;
  const service = services.find((s) => s.id === id);
  return service ? <ServiceContent service={service} /> : <NotFoundNotice text="Este servicio ya no está disponible" />;
}

function ServiceContent({ service: s }: { service: Service }) {
  const router = useRouter();
  const goBack = useGoBack();
  const { isAdmin, ready, requireLogin, serviceCategories, toast } = useStore();
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const closeDelete = useCallback(() => setDeleting(false), []);
  const category = serviceCategories.find((c) => c.id === s.category)?.name ?? s.category;
  const onDelete = async () => {
    setBusy(true);
    try {
      await deleteItem("services", s.id, [s.image]);
      toast("El servicio se eliminó correctamente.");
      router.push("/servicios");
    } catch (e) {
      toast(errorMessage(e));
      setBusy(false);
    }
  };
  const facts = [["PRECIO", money(s.price)], ["DURACIÓN", durationLabel(s.hours)], ["CATEGORÍA", category]];
  return (
    <div className="min-h-screen bg-white">
      <main className="relative mx-auto max-w-[820px] pb-[110px]">
        {deleting && <ConfirmDialog text="¿Seguro que deseas eliminar este servicio? Esta acción no se puede deshacer." confirm="Eliminar" busy={busy} onClose={closeDelete} onConfirm={onDelete} />}
        <Photo src={s.image} alt={s.title} sizes="(max-width: 820px) 100vw, 820px" className="h-[260px]" />
        <div className="absolute inset-x-4 top-6 flex justify-between">
          <RoundButton icon="back" label="Regresar" onClick={goBack} />
          {isAdmin ? (
            <div className="flex gap-2">
              <RoundButton icon="edit" label="Editar servicio" iconSize={18} onClick={() => router.push(`/admin/servicios/${s.id}`)} />
              <RoundButton icon="trash" label="Eliminar servicio" iconSize={18} onClick={() => setDeleting(true)} />
            </div>
          ) : <FavoriteButton id={s.id} type="SERVICE" variant="detail" />}
        </div>
        <div className="relative mx-4 -mt-12 rounded-3xl bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.12)]">
          <h1 className="title text-[26px] font-bold">{s.title}</h1>
          <div className="mt-0.5 text-[14px] text-muted">{s.subtitle}</div>
          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {facts.map(([label, value]) => (
              <div key={label} className="rounded-[14px] bg-rose/8 px-1.5 py-3 text-center">
                <div className="text-[11px] tracking-[0.1em] text-muted">{label}</div>
                <div className="text-[16px] font-bold text-rose-deep">{value}</div>
              </div>
            ))}
          </div>
          {s.deposit > 0 && <div className="mt-3.5 text-[14px] text-[#8C5F14]">Anticipo para apartar: {money(s.deposit)}</div>}
        </div>
        <div className="p-6">
          {s.description && <h2 className="title mb-1.5 text-[20px] font-bold">Sobre el servicio</h2>}
          <p className="whitespace-pre-line text-[14px] leading-[1.6] text-[#333]">{s.description}</p>
          {s.includes.length > 0 && <h2 className="title mb-1.5 mt-5 text-[20px] font-bold">Incluye</h2>}
          {s.includes.map((x, i) => (
            <div key={i} className="flex items-center gap-2 py-1 text-[14px]">
              <Icon name="check" size={16} className="text-rose" />
              {x}
            </div>
          ))}
        </div>
      </main>
      <div className="fixed inset-x-0 bottom-0 z-20 flex justify-center">
        <div className="flex w-full max-w-[820px] items-center gap-4 rounded-t-3xl bg-white p-4 shadow-[0_-4px_16px_rgba(0,0,0,0.12)]">
          <div>
            <div className="text-[11px] tracking-[0.1em] text-muted">TOTAL</div>
            <div className="title text-[24px] font-bold">{money(s.price)}</div>
          </div>
          {!isAdmin && (
            <button type="button" onClick={() => { if (!ready || requireLogin()) router.push(`/servicios/${s.id}/reservar`); }} className={`${PRIMARY} h-[52px] flex-1 text-[15px]`}>
              Reservar cita
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
