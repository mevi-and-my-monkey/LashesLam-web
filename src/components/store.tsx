"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import {
  DEMO_CART, DEMO_COURSE_STATUS, DEMO_FAVORITES, DEMO_USER, type CourseStatus,
} from "@/lib/demo";

type Store = {
  favorites: Record<string, boolean>;
  toggleFavorite: (id: string) => void;
  cart: Record<string, number>;
  cartCount: number;
  setQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  courseStatus: Record<string, CourseStatus>;
  requestCourse: (id: string) => void;
  phone: string;
  setPhone: (value: string) => void;
  address: string;
  setAddress: (value: string) => void;
  dark: boolean;
  toggleDark: () => void;
  toast: (message: string) => void;
  /** Última pantalla de lista visitada: a ella regresan los detalles. */
  getLastList: () => string;
  setLastList: (path: string) => void;
};

const StoreContext = createContext<Store | null>(null);

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore debe usarse dentro de <StoreProvider>");
  return store;
}

/** Estado de la clienta. Vive en memoria: al recargar vuelve a los datos de demostración. */
export function StoreProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState(DEMO_FAVORITES);
  const [cart, setCart] = useState(DEMO_CART);
  const [courseStatus, setCourseStatus] = useState(DEMO_COURSE_STATUS);
  const [phone, setPhone] = useState(DEMO_USER.phone);
  const [address, setAddress] = useState(DEMO_USER.address);
  const [dark, setDark] = useState(false);
  const [message, setMessage] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastList = useRef("/");

  const toast = useCallback((text: string) => {
    clearTimeout(toastTimer.current);
    setMessage(text);
    toastTimer.current = setTimeout(() => setMessage(""), 2000);
  }, []);
  const getLastList = useCallback(() => lastList.current, []);
  const setLastList = useCallback((path: string) => {
    lastList.current = path;
  }, []);

  const store = useMemo<Store>(
    () => ({
      favorites,
      toggleFavorite: (id) => setFavorites((f) => ({ ...f, [id]: !f[id] })),
      cart,
      cartCount: Object.values(cart).reduce((a, n) => a + n, 0),
      setQuantity: (id, quantity) =>
        setCart((c) => {
          const next = { ...c, [id]: quantity };
          if (quantity <= 0) delete next[id];
          return next;
        }),
      clearCart: () => setCart({}),
      courseStatus,
      requestCourse: (id) => setCourseStatus((s) => ({ ...s, [id]: "pendiente" })),
      phone, setPhone, address, setAddress,
      dark,
      toggleDark: () => setDark((d) => !d),
      toast, getLastList, setLastList,
    }),
    [favorites, cart, courseStatus, phone, address, dark, toast, getLastList, setLastList],
  );

  return (
    <StoreContext value={store}>
      <div className="app relative min-h-screen bg-page" data-dark={dark}>
        {children}
        {message && (
          <div role="status" className="fixed bottom-[120px] left-1/2 z-90 -translate-x-1/2 rounded-[20px] bg-[#323232] px-[18px] py-2.5 text-[14px] text-white">
            {message}
          </div>
        )}
      </div>
    </StoreContext>
  );
}
