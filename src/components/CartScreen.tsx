"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { Icon, type IconName } from "@/components/icons";
import { useStore } from "@/components/store";
import { BottomNav, DoneScreen, HEADER, Photo, PRIMARY, QuantityStepper, RoundButton, Sheet } from "@/components/ui";
import type { Product } from "@/lib/catalog";
import { money } from "@/lib/format";
import { SHIPPING_COST, waLink } from "@/lib/site";

type Delivery = "recoger" | "domicilio";
const DELIVERY_LABEL = { recoger: "Recoger en tienda", domicilio: "Envío a domicilio" };

export function CartScreen({ products, isAdmin }: { products: Product[]; isAdmin: boolean }) {
  const router = useRouter();
  const { cart, setQuantity, clearCart, phone, address } = useStore();
  const [delivery, setDelivery] = useState<Delivery>("recoger");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [order, setOrder] = useState<{ lines: string[]; delivery: string; total: string } | null>(null);
  const closeSheet = useCallback(() => setSheetOpen(false), []);

  const items = products.filter((p) => cart[p.id] > 0).map((p) => ({ ...p, quantity: cart[p.id] }));
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shipping = delivery === "domicilio" ? SHIPPING_COST : 0;
  const total = money(subtotal + shipping);

  const placeOrder = () => {
    const lines = items.map((i) => `• ${i.quantity} x ${i.title}`);
    const message = [
      "Hola, quiero hacer este pedido:",
      ...lines,
      `Entrega: ${DELIVERY_LABEL[delivery]}`,
      ...(delivery === "domicilio" ? [`Dirección: ${address}`, `Teléfono: ${phone}`] : []),
      `Total: ${total}`,
    ].join("\n");
    window.open(waLink(message), "_blank", "noopener,noreferrer");
    setOrder({ lines, delivery: DELIVERY_LABEL[delivery], total });
    clearCart();
    setSheetOpen(false);
    window.scrollTo(0, 0);
  };

  if (order) {
    return (
      <DoneScreen
        badge="Pedido enviado"
        title="¡Gracias por tu compra!"
        text="Tu pedido se envió por WhatsApp. Te confirmaremos disponibilidad y datos de pago en breve."
      >
        <div className="mt-8 w-full max-w-[440px] rounded-2xl bg-white p-4 text-left shadow-[0_1px_5px_rgba(0,0,0,0.1)]">
          <div className="flex justify-between">
            <span className="text-[12px] font-medium tracking-[0.12em] text-muted">RESUMEN</span>
            <span className="text-[14px] font-bold text-rose-deep">#P-2031</span>
          </div>
          {order.lines.map((l) => <div key={l} className="mt-2 text-[14px]">{l}</div>)}
          <div className="mt-2 text-[13px] text-rose-deep">{order.delivery}</div>
          <div className="mt-3 flex justify-between border-t border-[#f0e3df] pt-3">
            <span>Total</span>
            <span className="title text-[20px] font-bold">{order.total}</span>
          </div>
        </div>
        <Link href="/" className="mt-6 flex h-[52px] w-full max-w-[440px] items-center justify-center rounded-full bg-ink font-bold text-white">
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
        {items.length === 0 && (
          <div className="flex flex-col items-center px-6 py-[60px] text-center">
            <Icon name="cart" size={72} className="text-field" />
            <h2 className="title mb-2 mt-4 text-[24px] font-bold text-page-text">Tu carrito está vacío</h2>
            <p className="text-hint">Agrega productos desde la tienda para crear tu pedido</p>
          </div>
        )}
        <div className="flex flex-col gap-3">
          {items.map((i) => (
            <article key={i.id} className="flex gap-3 rounded-[20px] bg-white p-3 shadow-[0_1px_5px_rgba(0,0,0,0.1)]">
              <Photo tone={i.tone} className="size-[72px] rounded-2xl" />
              <div className="flex min-w-0 flex-1 flex-col">
                <h2 className="title text-[17px] font-bold">{i.title}</h2>
                <div className="mb-2 text-[12px] text-muted">{i.category}</div>
                <div><QuantityStepper quantity={i.quantity} max={i.stock} onChange={(n) => setQuantity(i.id, n)} /></div>
              </div>
              <div className="flex flex-col items-end justify-between">
                <RoundButton icon="close" label="Eliminar del carrito" iconSize={18} onClick={() => setQuantity(i.id, 0)} className="size-7 text-[#8a8a8a]" />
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
            <button type="button" onClick={() => setSheetOpen(true)} className="mt-4 flex h-[52px] w-full items-center justify-center gap-2.5 rounded-full bg-[#25D366] text-[15px] font-bold text-white">
              <Image src="/assets/ic_whatsapp.webp" alt="" width={22} height={22} />
              Finalizar pedido por WhatsApp
            </button>
          </div>
        </div>
      )}

      <BottomNav current="cart" isAdmin={isAdmin} />

      {sheetOpen && (
        <Sheet label="Forma de entrega" onClose={closeSheet}>
          <h2 className="title mb-4 text-[22px] font-bold">¿Cómo quieres recibir tu pedido?</h2>
          <div className="flex flex-col gap-3">
            <DeliveryOption icon="store" title="Recoger en tienda" text="Sin costo de envío" active={delivery === "recoger"} onClick={() => setDelivery("recoger")} />
            <DeliveryOption icon="house" title="Enviar a domicilio" text={`Envío: ${money(SHIPPING_COST)}`} active={delivery === "domicilio"} onClick={() => setDelivery("domicilio")} />
          </div>
          {delivery === "domicilio" && (
            <>
              <h3 className="title mb-2 mt-4 text-[18px] font-bold">Envío a domicilio</h3>
              <label className="block">
                <span className="mb-1 block text-[13px] text-mauve">Teléfono de contacto</span>
                <input type="tel" value={phone} readOnly className="h-[52px] w-full rounded-xl border border-field px-3.5 text-[16px]" />
              </label>
              <div className="mt-3 rounded-2xl bg-blush-soft px-3.5 py-3">
                <div className="text-[12px] font-bold text-rose-deep">Domicilio guardado</div>
                <div className="mt-1 text-[14px]">{address}</div>
              </div>
              <Link href="/perfil" className="mt-2 inline-block py-1.5 text-[14px] font-bold text-rose-deep">Usar otra dirección</Link>
            </>
          )}
          <button type="button" onClick={placeOrder} className={`${PRIMARY} mt-5 h-[52px] w-full text-[16px]`}>Continuar</button>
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
