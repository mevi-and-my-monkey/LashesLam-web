"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { Icon, type IconName } from "@/components/icons";
import { AddressFields } from "@/components/AddressFields";
import { GuestNotice, useStore } from "@/components/store";
import { BottomNav, DoneScreen, Field, HEADER, INPUT, Loading, Photo, PRIMARY, QuantityStepper, RoundButton, Sheet } from "@/components/ui";
import { createOrder, saveProfileField } from "@/lib/data";
import { errorMessage } from "@/lib/firebase";
import { firstName, money } from "@/lib/format";
import { orderMessage, waLink } from "@/lib/links";
import type { DeliveryType, ProductOrder } from "@/lib/types";
import { EMPTY_ADDRESS, formatAddress, validateAddress, validatePhone } from "@/lib/validation";

const DELIVERY_LABEL = { recoger: "Recoger en tienda", domicilio: "Envío a domicilio" };

export function CartScreen() {
  const router = useRouter();
  const { cart, setQuantity, clearCart, isGuest, products, productCategories, profile, ready, settings, toast, uid } = useStore();
  const [delivery, setDelivery] = useState<DeliveryType>("recoger");
  const [phoneDraft, setPhoneDraft] = useState<string | null>(null);
  const [newAddress, setNewAddress] = useState(false);
  const [address, setAddress] = useState(EMPTY_ADDRESS);
  const [showErrors, setShowErrors] = useState(false);
  const [sending, setSending] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [order, setOrder] = useState<ProductOrder | null>(null);
  const closeSheet = useCallback(() => setSheetOpen(false), []);

  // Precio y existencias actuales, por si cambiaron desde que se agregó al carrito.
  const items = !products ? [] : cart.map((i) => {
    const p = products.find((x) => x.id === i.productId);
    const stock = p?.stock ?? null;
    const problem = !p || stock === 0 ? "Ya no está disponible" : stock !== null && i.quantity > stock ? `Solo quedan ${stock}` : "";
    return { ...i, price: p?.price ?? i.price, title: p?.title ?? i.title, stock, problem };
  });
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shipping = delivery === "domicilio" ? settings.shippingCost : 0;
  const total = money(subtotal + shipping);
  const phone = phoneDraft ?? profile?.phone ?? "";
  const writesAddress = delivery === "domicilio" && (newAddress || !profile?.address);

  const openSheet = () => {
    if (items.some((i) => i.problem)) return toast("Revisa los productos marcados en tu carrito");
    setSheetOpen(true);
  };

  const placeOrder = async () => {
    if (!uid || !profile) return;
    if (validatePhone(phone) || (writesAddress && Object.keys(validateAddress(address)).length)) return setShowErrors(true);
    const destination = delivery === "recoger" ? "" : writesAddress ? formatAddress(address) : profile.address;
    // Se abre ya, dentro del clic: después de guardar, el navegador la bloquearía.
    const tab = window.open("", "_blank");
    setSending(true);
    try {
      const saved = await createOrder({
        userId: uid, nameUser: firstName(profile.name), emailUser: profile.email,
        items: items.map(({ productId, title, category, imageUrl, price, quantity }) => ({ productId, title, category, imageUrl, price, quantity })),
        subtotal, shipping, total: subtotal + shipping, deliveryType: delivery, address: destination,
      });
      if (tab) {
        tab.opener = null;
        tab.location.href = waLink(settings.whatsapp, orderMessage(saved));
      }
      setOrder(saved);
      clearCart();
      setSheetOpen(false);
      window.scrollTo(0, 0);
      // La orden ya quedó guardada; un fallo aquí solo afecta al perfil.
      await Promise.all([
        phone !== profile.phone && saveProfileField(uid, "phone", phone),
        writesAddress && saveProfileField(uid, "address", destination),
      ]).catch(() => toast("Tu pedido se guardó, pero no se pudo actualizar tu perfil"));
    } catch (e) {
      tab?.close();
      toast(errorMessage(e, "No se pudo registrar el pedido"));
    } finally {
      setSending(false);
    }
  };

  if (order) {
    return (
      <DoneScreen
        badge="Pedido registrado"
        title="¡Gracias por tu compra!"
        text="Envía el mensaje de WhatsApp que se abrió para confirmar disponibilidad y datos de pago."
      >
        <div className="mt-8 w-full max-w-[440px] rounded-2xl bg-white p-4 text-left shadow-[0_1px_5px_rgba(0,0,0,0.1)]">
          <div className="flex justify-between">
            <span className="text-[12px] font-medium tracking-[0.12em] text-muted">RESUMEN</span>
            <span className="text-[14px] font-bold text-rose-deep">#{order.orderNumber}</span>
          </div>
          {order.items.map((i) => <div key={i.productId} className="mt-2 text-[14px]">• {i.quantity} x {i.title}</div>)}
          <div className="mt-2 text-[13px] text-rose-deep">{DELIVERY_LABEL[order.deliveryType as DeliveryType]}</div>
          <div className="mt-3 flex justify-between border-t border-[#f0e3df] pt-3">
            <span>Total</span>
            <span className="title text-[20px] font-bold">{money(order.total)}</span>
          </div>
        </div>
        <a href={waLink(settings.whatsapp, orderMessage(order))} target="_blank" rel="noopener noreferrer" className="mt-6 flex h-[52px] w-full max-w-[440px] items-center justify-center rounded-full bg-[#25D366] font-bold text-white">
          Abrir WhatsApp
        </a>
        <Link href="/" className="mt-3 flex h-[52px] w-full max-w-[440px] items-center justify-center rounded-full bg-ink font-bold text-white">
          Volver al inicio
        </Link>
      </DoneScreen>
    );
  }

  return (
    <div className={items.length ? "pb-[360px]" : "pb-[130px]"}>
      <header className={`${HEADER} px-4 pb-4 pt-6`}>
        <div className="mx-auto flex max-w-[880px] items-center gap-3">
          <RoundButton icon="back" label="Volver al inicio" onClick={() => router.push("/")} />
          <h1 className="title text-[24px] font-bold">Mi carrito</h1>
        </div>
      </header>

      <main className="mx-auto max-w-[880px] p-4">
        {(!ready || !products) && <Loading />}
        {isGuest && <GuestNotice text="Inicia sesión para agregar productos a tu carrito y hacer tu pedido." />}
        {ready && products && !isGuest && items.length === 0 && (
          <div className="flex flex-col items-center px-6 py-[60px] text-center">
            <Icon name="cart" size={72} className="text-field" />
            <h2 className="title mb-2 mt-4 text-[24px] font-bold text-page-text">Tu carrito está vacío</h2>
            <p className="text-hint">Agrega productos desde la tienda para crear tu pedido</p>
          </div>
        )}
        <div className="flex flex-col gap-3">
          {items.map((i) => (
            <article key={i.productId} className="flex gap-3 rounded-[20px] bg-white p-3 shadow-[0_1px_5px_rgba(0,0,0,0.1)]">
              <Photo src={i.imageUrl} sizes="72px" className="size-[72px] rounded-2xl" />
              <div className="flex min-w-0 flex-1 flex-col">
                <h2 className="title text-[17px] font-bold">{i.title}</h2>
                <div className="mb-2 text-[12px] text-muted">{productCategories.find((c) => c.id === i.category)?.name ?? i.category}</div>
                {i.problem && <div className="mb-2 text-[12px] font-bold text-[#B23A48]">{i.problem}</div>}
                <div><QuantityStepper quantity={i.quantity} max={i.stock} onChange={(n) => setQuantity(i.productId, n)} /></div>
              </div>
              <div className="flex flex-col items-end justify-between">
                <RoundButton icon="close" label="Eliminar del carrito" iconSize={18} onClick={() => setQuantity(i.productId, 0)} className="size-7 text-[#8a8a8a]" />
                <span className="title text-[17px] font-bold text-rose-deep">{money(i.price * i.quantity)}</span>
              </div>
            </article>
          ))}
        </div>
      </main>

      {items.length > 0 && (
        <div className="fixed inset-x-0 bottom-28 z-20 flex justify-center px-4">
          <div className="w-full max-w-[880px] rounded-3xl bg-white p-4 shadow-[0_-4px_18px_rgba(0,0,0,0.12)]">
            <div className="flex justify-between text-[14px] text-muted"><span>Subtotal</span><span>{money(subtotal)}</span></div>
            <div className="mt-2 flex justify-between text-[14px] text-muted"><span>Envío</span><span>{money(shipping)}</span></div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="font-bold">Total</span>
              <span className="title text-[24px] font-bold">{total}</span>
            </div>
            <button type="button" onClick={openSheet} className="mt-4 flex h-[52px] w-full items-center justify-center gap-2.5 rounded-full bg-[#25D366] text-[15px] font-bold text-white">
              <Image src="/assets/ic_whatsapp.webp" alt="" width={22} height={22} />
              Finalizar pedido por WhatsApp
            </button>
          </div>
        </div>
      )}

      <BottomNav current="cart" />

      {sheetOpen && (
        <Sheet label="Forma de entrega" onClose={closeSheet}>
          <h2 className="title mb-4 text-[22px] font-bold">¿Cómo quieres recibir tu pedido?</h2>
          <div className="flex flex-col gap-3">
            <DeliveryOption icon="store" title="Recoger en tienda" text="Sin costo de envío" active={delivery === "recoger"} onClick={() => setDelivery("recoger")} />
            <DeliveryOption icon="house" title="Enviar a domicilio" text={`Envío: ${money(settings.shippingCost)}`} active={delivery === "domicilio"} onClick={() => setDelivery("domicilio")} />
          </div>
          <div className="h-4" />
          <Field label="Teléfono de contacto" error={showErrors ? validatePhone(phone) : ""}>
            <input type="tel" autoComplete="tel-national" inputMode="numeric" maxLength={10} value={phone} onChange={(e) => setPhoneDraft(e.target.value.replace(/\D/g, ""))} className={INPUT} />
          </Field>
          {delivery === "domicilio" && (
            <>
              <h3 className="title mb-2 mt-2 text-[18px] font-bold">Envío a domicilio</h3>
              {writesAddress ? (
                <AddressFields value={address} onChange={setAddress} showErrors={showErrors} />
              ) : (
                <div className="rounded-2xl bg-blush-soft px-3.5 py-3">
                  <div className="text-[12px] font-bold text-rose-deep">Domicilio guardado</div>
                  <div className="mt-1 text-[14px]">{profile?.address}</div>
                </div>
              )}
              {profile?.address && (
                <button type="button" onClick={() => setNewAddress(!newAddress)} className="mt-2 py-1.5 text-[14px] font-bold text-rose-deep">
                  {newAddress ? "Usar mi domicilio guardado" : "Usar otra dirección"}
                </button>
              )}
            </>
          )}
          <button type="button" disabled={sending} onClick={placeOrder} className={`${PRIMARY} mt-5 disabled:opacity-60 h-[52px] w-full text-[16px]`}>{sending ? "Enviando…" : "Continuar"}</button>
        </Sheet>
      )}
    </div>
  );
}

function DeliveryOption({ icon, title, text, active, onClick }: { icon: IconName; title: string; text: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex w-full items-center gap-3.5 rounded-2xl p-3.5 text-left ${active ? "border-2 border-rose bg-blush-soft" : "border border-[#E5D3D6] bg-white"}`}
    >
      <Icon name={icon} size={26} className="text-rose" />
      <span>
        <span className="block font-bold">{title}</span>
        <span className="text-[13px] text-muted">{text}</span>
      </span>
    </button>
  );
}
