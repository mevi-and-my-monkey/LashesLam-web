"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useStore } from "@/components/store";
import { Field, HEADER, INPUT, Loading, NotFoundNotice, Photo, PRIMARY, RoundButton } from "@/components/ui";
import { NO_BANNER, saveCourse, saveProduct, saveService } from "@/lib/data";
import { errorMessage } from "@/lib/firebase";
import { dmyToIso, isoToDmy } from "@/lib/format";
import type { Category, Course, Product, Service } from "@/lib/types";

const AREA = `${INPUT} h-auto min-h-[110px] py-3`;
const MAX_PHOTOS = 5;
const isNumber = (v: string) => v.trim() !== "" && Number.isFinite(Number(v)) && Number(v) >= 0;
const lines = (v: string) => v.split("\n").map((s) => s.trim()).filter(Boolean);
/** Los valores guardados en 0 se muestran vacíos. */
const text = (n?: number) => (n ? String(n) : "");

/** Alta y edición de cursos, productos y servicios. */
export function AdminForm() {
  const { kind, id } = useParams<{ kind: string; id: string }>();
  const banner = Number(useSearchParams().get("banner") ?? NO_BANNER);
  const { courses, products, services, isAdmin, ready } = useStore();
  if (!ready || !courses || !products || !services) return <Loading className="min-h-screen" />;
  if (!isAdmin) return <NotFoundNotice text="Esta sección es solo para la administradora" />;

  const isNew = id === "nuevo";
  if (kind === "cursos") {
    const item = courses.find((c) => c.id === id);
    if (isNew || item) return <CourseForm key={id} item={item} banner={Number.isInteger(banner) ? banner : NO_BANNER} />;
  } else if (kind === "productos") {
    const item = products.find((p) => p.id === id);
    if (isNew || item) return <ProductForm key={id} item={item} />;
  } else if (kind === "servicios") {
    const item = services.find((s) => s.id === id);
    if (isNew || item) return <ServiceForm key={id} item={item} />;
  }
  return <NotFoundNotice text="No encontramos lo que quieres editar" />;
}

function FormPage({ title, back, error, onSave, children }: {
  title: string; back: string; error: string; onSave: () => Promise<void>; children: ReactNode;
}) {
  const router = useRouter();
  const { toast } = useStore();
  const [saving, setSaving] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (error) return toast(error);
    setSaving(true);
    try {
      await onSave();
      toast("Se guardó correctamente");
      router.push(back);
    } catch (err) {
      toast(errorMessage(err));
      setSaving(false);
    }
  };
  return (
    <div className="min-h-screen bg-white pb-10">
      <header className={`${HEADER} px-4 pb-4 pt-6`}>
        <div className="mx-auto flex max-w-[640px] items-center gap-3">
          <RoundButton icon="back" label="Regresar" onClick={() => router.push(back)} />
          <h1 className="title text-[24px] font-bold">{title}</h1>
        </div>
      </header>
      <form onSubmit={submit} noValidate className="mx-auto max-w-[640px] p-4">
        {children}
        <button type="submit" disabled={saving} className={`${PRIMARY} mt-4 h-[52px] w-full disabled:opacity-60`}>{saving ? "Guardando…" : "Guardar"}</button>
      </form>
    </div>
  );
}

/** Vista previa de un archivo recién elegido. */
function usePreview(file: File | null) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!file) return;
    const next = URL.createObjectURL(file);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrl(next);
    return () => {
      URL.revokeObjectURL(next);
      setUrl("");
    };
  }, [file]);
  return url;
}

function ImageField({ label, current, file, onPick }: { label: string; current?: string; file: File | null; onPick: (f: File) => void }) {
  const preview = usePreview(file);
  return (
    <label className="mb-4 block cursor-pointer">
      <span className="mb-1 block text-[13px] text-mauve">{label}</span>
      <Photo src={preview || current} sizes="640px" fit="contain" className="h-[180px] w-full rounded-2xl" />
      <span className="mt-1 block text-[14px] font-bold text-rose-deep">{preview || current ? "Cambiar imagen" : "Elegir imagen"}</span>
      <input type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) onPick(f); }} />
    </label>
  );
}

/** Campos de texto de un formulario, con lo mínimo para enlazarlos. */
function useFields<T extends Record<string, string>>(initial: T) {
  const [values, setValues] = useState(initial);
  const bind = (key: keyof T) => ({
    value: values[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setValues((v) => ({ ...v, [key]: e.target.value })),
  });
  return { values, bind };
}

type Bound = ReturnType<ReturnType<typeof useFields>["bind"]>;

function CategoryField({ categories, bound }: { categories: Category[]; bound: Bound }) {
  return (
    <Field label="Categoría">
      <select {...bound} className={INPUT}>
        <option value="">Selecciona una categoría</option>
        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
    </Field>
  );
}

function CourseForm({ item, banner }: { item?: Course; banner: number }) {
  const { settings } = useStore();
  const { values: v, bind } = useFields({
    title: item?.title ?? "", description: item?.description ?? "", date: dmyToIso(item?.date ?? ""),
    start: item?.start ?? "", end: item?.end ?? "", cost: text(item?.cost), deposit: text(item?.deposit),
    instructor: item?.instructor ?? "", instructorBio: item?.instructorBio ?? "", location: item?.location ?? "",
    t0: item?.syllabus[0] ?? "", t1: item?.syllabus[1] ?? "", t2: item?.syllabus[2] ?? "", t3: item?.syllabus[3] ?? "", t4: item?.syllabus[4] ?? "",
  });
  const [image, setImage] = useState<File | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const syllabus = [v.t0, v.t1, v.t2, v.t3, v.t4].map((t) => t.trim());
  // La ubicación guardada se conserva aunque ya no esté en la lista de sucursales.
  const places = settings.locations.some((l) => l.name === item?.location) || !item?.location
    ? settings.locations
    : [{ name: item.location, lat: item.lat, lng: item.lng }, ...settings.locations];

  let error = "";
  if (Object.values(v).some((x) => !x.trim())) error = "Completa todos los campos, incluidos los 5 temarios";
  else if (!isNumber(v.cost) || !isNumber(v.deposit)) error = "El costo y el apartado deben ser números";
  else if (v.end <= v.start) error = "La hora de fin debe ser después de la de inicio";
  else if ((!image && !item?.image) || (!photo && !item?.instructorImage)) error = "Agrega la imagen del curso y la de la instructora";

  const save = () => {
    const place = places.find((l) => l.name === v.location);
    return saveCourse({
      id: item?.id ?? "", title: v.title.trim(), description: v.description.trim(), date: isoToDmy(v.date), start: v.start, end: v.end,
      cost: Number(v.cost), deposit: Number(v.deposit), instructor: v.instructor.trim(), instructorBio: v.instructorBio.trim(),
      location: v.location, lat: place?.lat ?? null, lng: place?.lng ?? null, syllabus,
      image: item?.image ?? "", instructorImage: item?.instructorImage ?? "", banner: item?.banner ?? banner,
    }, image, photo);
  };

  return (
    <FormPage title={item ? "Editar curso" : "Nuevo curso"} back={item ? `/cursos/${item.id}` : "/"} error={error} onSave={save}>
      <ImageField label="Imagen del curso" current={item?.image} file={image} onPick={setImage} />
      <Field label="Título"><input {...bind("title")} className={INPUT} /></Field>
      <Field label="Descripción"><textarea {...bind("description")} className={AREA} /></Field>
      <Field label="Fecha"><input type="date" {...bind("date")} className={INPUT} /></Field>
      <div className="grid grid-cols-2 gap-x-3">
        <Field label="Hora de inicio"><input type="time" {...bind("start")} className={INPUT} /></Field>
        <Field label="Hora de fin"><input type="time" {...bind("end")} className={INPUT} /></Field>
        <Field label="Costo"><input inputMode="decimal" {...bind("cost")} className={INPUT} /></Field>
        <Field label="Apartar con"><input inputMode="decimal" {...bind("deposit")} className={INPUT} /></Field>
      </div>
      <Field label="Ubicación">
        <select {...bind("location")} className={INPUT}>
          <option value="">Selecciona una sucursal</option>
          {places.map((l) => <option key={l.name} value={l.name}>{l.name}</option>)}
        </select>
      </Field>
      {(["t0", "t1", "t2", "t3", "t4"] as const).map((k, i) => (
        <Field key={k} label={`Temario ${i + 1}`}><input {...bind(k)} className={INPUT} /></Field>
      ))}
      <ImageField label="Foto de la instructora" current={item?.instructorImage} file={photo} onPick={setPhoto} />
      <Field label="Instructora"><input {...bind("instructor")} className={INPUT} /></Field>
      <Field label="Sobre la instructora"><textarea {...bind("instructorBio")} className={AREA} /></Field>
    </FormPage>
  );
}

function NewPhoto({ file, onRemove }: { file: File; onRemove: () => void }) {
  return <PhotoTile src={usePreview(file)} onRemove={onRemove} />;
}
function PhotoTile({ src, onRemove }: { src: string; onRemove: () => void }) {
  return (
    <div className="relative">
      <Photo src={src} sizes="96px" className="size-24 rounded-xl" />
      <RoundButton icon="close" label="Quitar foto" iconSize={16} onClick={onRemove} className="absolute -right-1.5 -top-1.5 size-7 bg-ink text-white" />
    </div>
  );
}

function ProductForm({ item }: { item?: Product }) {
  const { productCategories } = useStore();
  const { values: v, bind } = useFields({
    title: item?.title ?? "", description: item?.description ?? "", features: item?.features.join("\n") ?? "",
    listPrice: text(item?.listPrice), actualPrice: text(item?.actualPrice), stock: item?.stock == null ? "" : String(item.stock), category: item?.category ?? "",
  });
  const [best, setBest] = useState(item?.bestSeller ?? false);
  const [kept, setKept] = useState(item?.images ?? []);
  const [added, setAdded] = useState<File[]>([]);
  const room = MAX_PHOTOS - kept.length - added.length;

  let error = "";
  if (!v.title.trim() || !v.description.trim()) error = "Escribe el título y la descripción";
  else if (!isNumber(v.listPrice) || !isNumber(v.actualPrice)) error = "Escribe los dos precios con números";
  else if (v.stock.trim() && !/^\d+$/.test(v.stock.trim())) error = "Las existencias deben ser un número entero";
  else if (!v.category) error = "Selecciona una categoría";
  else if (kept.length + added.length === 0) error = "Agrega al menos una foto";

  const save = () => saveProduct({
    id: item?.id ?? "", title: v.title.trim(), description: v.description.trim(), features: lines(v.features),
    listPrice: Number(v.listPrice), actualPrice: Number(v.actualPrice), price: 0, oldPrice: 0,
    stock: v.stock.trim() ? Number(v.stock) : null, category: v.category, bestSeller: best, images: kept,
  }, added);

  return (
    <FormPage title={item ? "Editar producto" : "Nuevo producto"} back={item ? `/productos/${item.id}` : "/productos"} error={error} onSave={save}>
      <div className="mb-1 text-[13px] text-mauve">Fotos (máximo {MAX_PHOTOS})</div>
      <div className="mb-4 flex flex-wrap gap-3">
        {kept.map((src) => <PhotoTile key={src} src={src} onRemove={() => setKept(kept.filter((x) => x !== src))} />)}
        {added.map((f, i) => <NewPhoto key={`${f.name}-${f.lastModified}-${i}`} file={f} onRemove={() => setAdded(added.filter((x) => x !== f))} />)}
        {room > 0 && (
          <label className="flex size-24 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-rose text-center text-[13px] font-bold text-rose-deep">
            Agregar
            <input type="file" accept="image/*" multiple aria-label="Agregar fotos" className="sr-only" onChange={(e) => {
              const files = [...(e.target.files ?? [])].slice(0, room);
              e.target.value = "";
              setAdded((a) => [...a, ...files]);
            }} />
          </label>
        )}
      </div>
      <Field label="Título"><input {...bind("title")} className={INPUT} /></Field>
      <Field label="Descripción"><textarea {...bind("description")} className={AREA} /></Field>
      <Field label="Características (una por línea)"><textarea {...bind("features")} className={AREA} /></Field>
      <div className="grid grid-cols-2 gap-x-3">
        <Field label="Precio normal"><input inputMode="decimal" {...bind("listPrice")} className={INPUT} /></Field>
        <Field label="Precio actual"><input inputMode="decimal" {...bind("actualPrice")} className={INPUT} /></Field>
      </div>
      <Field label="Existencias (vacío = sin control de inventario)"><input inputMode="numeric" {...bind("stock")} className={INPUT} /></Field>
      <CategoryField categories={productCategories} bound={bind("category")} />
      <label className="flex items-center gap-3 py-2">
        <input type="checkbox" checked={best} onChange={(e) => setBest(e.target.checked)} className="size-5 accent-rose" />
        Más vendido
      </label>
    </FormPage>
  );
}

function ServiceForm({ item }: { item?: Service }) {
  const { serviceCategories } = useStore();
  const { values: v, bind } = useFields({
    title: item?.title ?? "", subtitle: item?.subtitle ?? "", hours: text(item?.hours), price: text(item?.price), deposit: text(item?.deposit),
    category: item?.category ?? "", description: item?.description ?? "", includes: item?.includes.join("\n") ?? "",
  });
  const [image, setImage] = useState<File | null>(null);

  let error = "";
  if (!v.title.trim() || !v.subtitle.trim()) error = "Escribe el título y el subtítulo";
  else if (!isNumber(v.hours) || Number(v.hours) === 0) error = "Escribe la duración en horas, por ejemplo 1.5";
  else if (!isNumber(v.price)) error = "Escribe el precio con números";
  else if (v.deposit.trim() && !isNumber(v.deposit)) error = "El anticipo debe ser un número";
  else if (!v.category) error = "Selecciona una categoría";
  else if (!image && !item?.image) error = "Agrega una imagen";

  const save = () => saveService({
    id: item?.id ?? "", title: v.title.trim(), subtitle: v.subtitle.trim(), hours: Number(v.hours), price: Number(v.price), deposit: Number(v.deposit) || 0,
    category: v.category, description: v.description.trim(), includes: lines(v.includes), image: item?.image ?? "",
  }, image);

  return (
    <FormPage title={item ? "Editar servicio" : "Nuevo servicio"} back={item ? `/servicios/${item.id}` : "/servicios"} error={error} onSave={save}>
      <ImageField label="Imagen del servicio" current={item?.image} file={image} onPick={setImage} />
      <Field label="Título"><input {...bind("title")} className={INPUT} /></Field>
      <Field label="Subtítulo"><input {...bind("subtitle")} className={INPUT} /></Field>
      <div className="grid grid-cols-3 gap-x-3">
        <Field label="Duración (horas)"><input inputMode="decimal" {...bind("hours")} className={INPUT} /></Field>
        <Field label="Precio"><input inputMode="decimal" {...bind("price")} className={INPUT} /></Field>
        <Field label="Anticipo"><input inputMode="decimal" {...bind("deposit")} className={INPUT} /></Field>
      </div>
      <CategoryField categories={serviceCategories} bound={bind("category")} />
      <Field label="Descripción"><textarea {...bind("description")} className={AREA} /></Field>
      <Field label="Incluye (una cosa por línea)"><textarea {...bind("includes")} className={AREA} /></Field>
    </FormPage>
  );
}
