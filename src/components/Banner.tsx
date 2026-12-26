"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import { useStore } from "@/components/store";
import { Loading, Photo, Sheet } from "@/components/ui";
import { addBanner, removeBanner } from "@/lib/data";
import { errorMessage } from "@/lib/firebase";

/** Banners de Firestore. Cada curso puede ligarse a uno por su posición. */
export function Banner() {
  const router = useRouter();
  const { banners, courses, isAdmin, toast } = useStore();
  const [current, setCurrent] = useState(0);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const close = useCallback(() => setEditing(false), []);
  const count = banners?.length ?? 0;
  const index = count ? current % count : 0;

  useEffect(() => {
    if (count < 2 || editing) return;
    const timer = setInterval(() => setCurrent((i) => (i + 1) % count), 5000);
    return () => clearInterval(timer);
  }, [count, editing, current]);

  if (banners && !count && !isAdmin) return null;

  const open = () => {
    const course = courses?.find((c) => c.banner === index);
    if (course) router.push(`/cursos/${course.id}`);
    else if (isAdmin) router.push(`/admin/cursos/nuevo?banner=${index}`);
  };
  const run = async (action: Promise<void>, done: string) => {
    setBusy(true);
    try {
      await action;
      toast(done);
      setEditing(false);
    } catch (e) {
      toast(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="px-4 pt-4">
      {!banners && <Loading className="h-[200px] rounded-2xl bg-white/50" />}
      {count > 0 && (
        <button type="button" onClick={open} aria-label={`Abrir banner ${index + 1}`} className="block w-full overflow-hidden rounded-2xl">
          <Photo key={banners![index]} src={banners![index]} fit="contain" sizes="(max-width: 1180px) 100vw, 1180px" className="h-[200px] w-full bg-white/50 sm:h-[300px]" />
        </button>
      )}
      {count > 1 && (
        <div className="mt-2.5 flex justify-center gap-1.5">
          {banners!.map((url, i) => (
            <button key={url} type="button" aria-label={`Banner ${i + 1}`} onClick={() => setCurrent(i)} className={`h-1.5 rounded-[3px] ${i === index ? "w-[18px] bg-rose" : "w-1.5 bg-[#E8C3CA]"}`} />
          ))}
        </div>
      )}
      {isAdmin && (
        <div className="text-right">
          <button type="button" onClick={() => setEditing(true)} className="p-2 text-[14px] font-medium text-rose-deep">Editar</button>
        </div>
      )}
      {editing && (
        <Sheet label="Administrar banners" onClose={close}>
          <h2 className="title mb-3 text-[22px] font-bold">Administrar banners</h2>
          <label className="flex w-full cursor-pointer items-center gap-3.5 border-b border-[#f3e6e8] px-1 py-3.5 text-[16px]">
            <Icon name="plus" size={22} className="text-rose" />
            Subir nuevo banner
            <input type="file" accept="image/*" disabled={busy} className="sr-only" onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) run(addBanner(file), "Banner agregado correctamente");
            }} />
          </label>
          {count > 0 && (
            <button type="button" disabled={busy} onClick={() => run(removeBanner(banners![index]), "Banner eliminado correctamente")} className="flex w-full items-center gap-3.5 px-1 py-3.5 text-left text-[16px]">
              <Icon name="trash" size={22} className="text-rose" />
              Eliminar banner actual ({index + 1} de {count})
            </button>
          )}
          {busy && <Loading className="h-16" />}
        </Sheet>
      )}
    </section>
  );
}
