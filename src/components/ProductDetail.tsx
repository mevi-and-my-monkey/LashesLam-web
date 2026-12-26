"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { useStore } from "@/components/store";
import { ConfirmDialog, FavoriteButton, Loading, MoreInfo, NotFoundNotice, Photo, QuantityStepper, RoundButton, useGoBack } from "@/components/ui";
import { deleteItem } from "@/lib/data";
import { errorMessage } from "@/lib/firebase";
import { moneyShort } from "@/lib/format";
import { productMessage, waLink } from "@/lib/links";
import type { Product } from "@/lib/types";

const SHADOW = "shadow-[0_2px_6px_rgba(0,0,0,0.2)]";

export function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { products } = useStore();
  if (!products) return <Loading className="min-h-screen bg-white" />;
  const product = products.find((p) => p.id === id);
  return product ? <ProductContent product={product} /> : <NotFoundNotice text="Este producto ya no está disponible" />;
}

function ProductContent({ product: p }: { product: Product }) {
  const router = useRouter();
  const goBack = useGoBack();
  const { addToCart, cart, isAdmin, requireLogin, settings, toast } = useStore();
  const [photo, setPhoto] = useState(0);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const closeDelete = useCallback(() => setDeleting(false), []);
  const [quantity, setLocalQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const discount = p.oldPrice > p.price ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0;

  const add = () => {
    if (!requireLogin()) return;
    const inCart = cart.find((i) => i.productId === p.id)?.quantity ?? 0;
    const allowed = p.stock === null ? quantity : Math.min(quantity, p.stock - inCart);
    if (allowed <= 0) return toast("Ya tienes en tu carrito todas las piezas disponibles");
    addToCart({ productId: p.id, title: p.title, category: p.category, imageUrl: p.images[0] ?? "", price: p.price, quantity: allowed });
    setLocalQuantity(1);
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 2000);
  };

  const onDelete = async () => {
    setBusy(true);
    try {
      await deleteItem("products", p.id, p.images);
      toast("El producto se eliminó correctamente.");
      router.push("/productos");
    } catch (e) {
      toast(errorMessage(e));
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {deleting && <ConfirmDialog text="¿Seguro que deseas eliminar este producto? Esta acción no se puede deshacer." confirm="Eliminar" busy={busy} onClose={closeDelete} onConfirm={onDelete} />}
      <main className="relative mx-auto max-w-[820px] pb-[60px]">
        <div
          className="scroll-x h-[300px] snap-x snap-mandatory rounded-b-2xl"
          onScroll={(e) => setPhoto(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        >
          {(p.images.length ? p.images : [""]).map((src, i) => (
            <Photo key={i} src={src} alt={p.title} fit="contain" sizes="(max-width: 820px) 100vw, 820px" className="h-full w-full snap-center bg-blush-soft" />
          ))}
        </div>
        <div className="mt-2 flex justify-center gap-1.5">
          {p.images.length > 1 && p.images.map((src, i) => (
            <span key={src} className={`h-1.5 rounded-[3px] ${i === photo ? "w-4 bg-rose" : "w-1.5 bg-[#e8c3ca]"}`} />
          ))}
        </div>
        <div className="absolute right-3 top-4 flex gap-2">
          {isAdmin && (
            <>
              <RoundButton icon="edit" label="Editar" onClick={() => router.push(`/admin/productos/${p.id}`)} className={`size-11 bg-[#FFD9DE] text-[#3E0014] ${SHADOW}`} />
              <RoundButton icon="trash" label="Eliminar" onClick={() => setDeleting(true)} className={`size-11 bg-[#F9DEDC] text-[#410E0B] ${SHADOW}`} />
            </>
          )}
          {!isAdmin && <FavoriteButton id={p.id} type="PRODUCT" variant="detail" />}
          <RoundButton icon="close" label="Cerrar" iconSize={22} onClick={goBack} className={`size-11 bg-[#FEEEEE] text-mauve ${SHADOW}`} />
        </div>

        <div className="p-4">
          {p.bestSeller && (
            <span className="mb-2 inline-flex items-center gap-1 rounded-full border border-gold bg-blush-soft px-3 py-1 text-[11px] font-bold tracking-[0.04em] text-gold-deep">
              <Icon name="star" size={12} className="text-gold" />
              Más vendido
            </span>
          )}
          <h1 className="title mb-2 text-[28px] font-bold uppercase leading-[1.1]">{p.title}</h1>
          <ul className="mb-2 list-disc pl-[18px] text-[14px] text-[#444]">
            {p.features.map((f, i) => <li key={i}>{f}</li>)}
          </ul>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="title text-[32px] font-bold text-rose-deep">{moneyShort(p.price)}</span>
            {discount > 0 && (
              <>
                <span className="title text-[18px] text-[#9a9a9a] line-through">{moneyShort(p.oldPrice)}</span>
                <span className="rounded-full border-[0.5px] border-rose/30 bg-blush-soft px-2 py-0.5 text-[12px] font-bold text-rose-deep">-{discount}%</span>
              </>
            )}
          </div>

          {p.stock === null || p.stock > 0 ? (
            <>
              {p.stock !== null && <div className="mb-1 mt-2 text-[14px] font-bold text-[#4E7044]">Disponibles: {p.stock}</div>}
              {!isAdmin && (
                <div className="flex items-center gap-3 py-2">
                  <QuantityStepper quantity={quantity} max={p.stock} onChange={setLocalQuantity} />
                  <button
                    type="button"
                    onClick={add}
                    className={`flex h-[46px] flex-1 items-center justify-center gap-2 rounded-full font-bold text-white ${added ? "bg-[#4E7044]" : "bg-rose"}`}
                  >
                    <Icon name="cart" size={18} />
                    {added ? "Agregado al carrito ✓" : "Agregar al carrito"}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="my-2 flex h-[46px] items-center justify-center rounded-full bg-[#EDEDED] font-medium text-muted">
              Sin stock disponible por el momento
            </div>
          )}

          <h2 className="title mb-1.5 mt-4 text-[22px] font-bold">Descripción</h2>
          <p className="whitespace-pre-line text-[14px] leading-[1.6] text-[#333]">{p.description}</p>
          <MoreInfo whatsappHref={waLink(settings.whatsapp, productMessage(p.title, p.price))} />
        </div>
      </main>
    </div>
  );
}
