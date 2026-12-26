"use client";

import { onAuthStateChanged, type User } from "firebase/auth";
import Link from "next/link";
import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode,
} from "react";
import * as data from "@/lib/data";
import { errorMessage, firebase, isConfigured } from "@/lib/firebase";
import { dmyToIso, isoDate } from "@/lib/format";
import type {
  CartItem, Category, Course, CourseRequest, CourseStatus, Product, ProductOrder, Profile, RemoteSettings, Reservation, Service,
} from "@/lib/types";

type Store = {
  /** Catálogo público. `undefined` = todavía cargando. */
  courses?: Course[];
  products?: Product[];
  services?: Service[];
  productCategories: Category[];
  serviceCategories: Category[];
  banners?: string[];
  settings: RemoteSettings;

  /** Falso hasta saber si hay sesión y de qué tipo. */
  ready: boolean;
  uid: string | null;
  profile: Profile | null;
  isGuest: boolean;
  isAdmin: boolean;
  /** Devuelve true si hay sesión; si no, invita a iniciarla. */
  requireLogin: () => boolean;
  /** A dónde volver después de iniciar sesión. */
  getReturnPath: () => string;

  /** De la clienta; si es administradora, las de todas las clientas. */
  courseRequests?: CourseRequest[];
  orders?: ProductOrder[];
  reservations?: Reservation[];
  courseStatus: (courseId: string) => CourseStatus;

  favorites: string[];
  toggleFavorite: (id: string, type: data.FavoriteType) => void;
  cart: CartItem[];
  cartCount: number;
  addToCart: (item: CartItem) => void;
  setQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;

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

type UserData = {
  profile: Profile | null;
  favorites: string[];
  courseRequests?: CourseRequest[];
  orders?: ProductOrder[];
  reservations?: Reservation[];
  cart: CartItem[];
};
const NO_USER_DATA: UserData = { profile: null, favorites: [], cart: [] };

const cartKey = (uid: string) => `lasheslam:cart:${uid}`;
function readJson<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "") as T;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sin almacenamiento (modo privado): se conserva solo en memoria.
  }
}

/** Hoy cuenta como próximo. */
export const isUpcoming = (c: Course) => dmyToIso(c.date) >= isoDate(new Date());

export function StoreProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<Pick<Store, "courses" | "products" | "services" | "banners">>({});
  const [productCategories, setProductCategories] = useState<Category[]>([]);
  const [serviceCategories, setServiceCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<RemoteSettings | null>(null);
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [mine, setMine] = useState<UserData>(NO_USER_DATA);
  const [dark, setDark] = useState(false);
  const [message, setMessage] = useState("");
  const [askLogin, setAskLogin] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastList = useRef("/");
  const returnPath = useRef("/");

  const toast = useCallback((text: string) => {
    clearTimeout(toastTimer.current);
    setMessage(text);
    toastTimer.current = setTimeout(() => setMessage(""), 3000);
  }, []);
  const getLastList = useCallback(() => lastList.current, []);
  const setLastList = useCallback((path: string) => {
    lastList.current = path;
  }, []);
  const getReturnPath = useCallback(() => returnPath.current, []);

  // Catálogo público, configuración y sesión: una sola vez, también para invitadas.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDark(readJson("lasheslam:dark", false));
    if (!isConfigured) return;
    const fail = (key: "courses" | "products" | "services" | "banners") => (text: string) => {
      toast(text);
      setCatalog((c) => ({ ...c, [key]: c[key] ?? [] }));
    };
    const stops = [
      data.watchCourses((courses) => setCatalog((c) => ({ ...c, courses })), fail("courses")),
      data.watchProducts((products) => setCatalog((c) => ({ ...c, products })), fail("products")),
      data.watchServices((services) => setCatalog((c) => ({ ...c, services })), fail("services")),
      data.watchBanners((banners) => setCatalog((c) => ({ ...c, banners })), fail("banners")),
      data.watchProductCategories(setProductCategories, toast),
      data.watchServiceCategories(setServiceCategories, toast),
      onAuthStateChanged(firebase().auth, setUser),
    ];
    data.loadSettings().then(setSettings, (e) => {
      console.error("No se pudo leer Remote Config", e);
      setSettings(data.DEFAULT_SETTINGS);
    });
    return () => stops.forEach((stop) => stop());
  }, [toast]);

  const uid = user?.uid ?? null;
  const ready = user !== undefined && settings !== null;
  const isAdmin = ready && !!user?.email && settings.admins.includes(user.email);

  // Datos de la sesión. Solo decide qué se muestra: los permisos reales están en las reglas de Firestore.
  useEffect(() => {
    if (!ready || !user) return;
    const put = (part: Partial<UserData>) => setMine((m) => ({ ...m, ...part }));
    put({ cart: readJson<CartItem[]>(cartKey(user.uid), []) });
    const onCourses = (courseRequests: CourseRequest[]) => put({ courseRequests });
    const onOrders = (orders: ProductOrder[]) => put({ orders });
    const onReservations = (reservations: Reservation[]) => put({ reservations });
    const stops = [
      data.watchProfile(user, (profile) => put({ profile }), toast),
      data.watchFavorites(user.uid, (favorites) => put({ favorites }), toast),
      ...(isAdmin
        ? [
            data.watchPendingCourseRequests(onCourses, toast),
            data.watchAllOrders(onOrders, toast),
            data.watchAllReservations(onReservations, toast),
          ]
        : [
            data.watchMyCourses(user.uid, onCourses, toast),
            data.watchMyOrders(user.uid, onOrders, toast),
            data.watchMyReservations(user.uid, onReservations, toast),
          ]),
    ];
    return () => {
      stops.forEach((stop) => stop());
      setMine(NO_USER_DATA);
    };
  }, [ready, user, isAdmin, toast]);

  // Aviso (una vez por navegador) cuando Laura confirma un curso o una cita.
  const { courseRequests, reservations } = mine;
  useEffect(() => {
    if (!uid || isAdmin) return;
    const key = `lasheslam:notified:${uid}`;
    const seen = readJson<string[]>(key, []);
    const news = [
      ...(reservations ?? []).filter((r) => r.status === "agendado").map((r) => ({ id: r.reservationId, text: `Cita agendada 🎉 ${r.serviceName}` })),
      ...(courseRequests ?? []).filter((c) => c.status === "aceptado").map((c) => ({ id: c.requestId, text: `Curso confirmado 🎉 ${c.courseName}` })),
    ].filter((n) => !seen.includes(n.id));
    if (!news.length) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    toast(news[0].text);
    write(key, [...seen, ...news.map((n) => n.id)]);
  }, [uid, isAdmin, courseRequests, reservations, toast]);

  const updateCart = useCallback((change: (items: CartItem[]) => CartItem[]) => {
    if (!uid) return;
    setMine((m) => {
      const cart = change(m.cart);
      write(cartKey(uid), cart);
      return { ...m, cart };
    });
  }, [uid]);

  const store = useMemo<Store>(() => {
    const requireLogin = () => {
      if (uid) return true;
      if (ready) {
        returnPath.current = window.location.pathname;
        setAskLogin(true);
      } else {
        toast("Cargando tu sesión. Intenta de nuevo en un momento.");
      }
      return false;
    };
    return {
      ...catalog, productCategories, serviceCategories,
      settings: settings ?? data.DEFAULT_SETTINGS,
      ready, uid, isAdmin,
      isGuest: ready && !uid,
      requireLogin, getReturnPath,
      ...mine,
      courseStatus: (id) => {
        const status = isAdmin ? undefined : mine.courseRequests?.find((r) => r.courseId === id)?.status;
        return status === "pendiente" || status === "aceptado" ? status : "solicitar";
      },
      toggleFavorite: (id, type) => {
        if (!requireLogin() || !uid) return;
        data.setFavorite(uid, id, type, !mine.favorites.includes(id)).catch((e) => toast(errorMessage(e)));
      },
      cartCount: mine.cart.reduce((n, i) => n + i.quantity, 0),
      addToCart: (item) => updateCart((items) =>
        items.some((i) => i.productId === item.productId)
          ? items.map((i) => (i.productId === item.productId ? { ...item, quantity: i.quantity + item.quantity } : i))
          : [...items, item]),
      setQuantity: (id, quantity) => updateCart((items) =>
        quantity <= 0 ? items.filter((i) => i.productId !== id) : items.map((i) => (i.productId === id ? { ...i, quantity } : i))),
      clearCart: () => updateCart(() => []),
      dark,
      toggleDark: () => {
        write("lasheslam:dark", !dark);
        setDark(!dark);
      },
      toast, getLastList, setLastList,
    };
  }, [catalog, productCategories, serviceCategories, settings, ready, uid, isAdmin, mine, dark, toast, getLastList, setLastList, getReturnPath, updateCart]);

  return (
    <StoreContext value={store}>
      <div className="app relative min-h-screen bg-page" data-dark={dark}>
        {!isConfigured && (
          <p role="alert" className="bg-ink px-4 py-3 text-center text-[14px] text-white">
            Falta conectar Firebase: agrega las claves de la app web en <code>.env.local</code> (ver README).
          </p>
        )}
        {children}
        {askLogin && <LoginPrompt onClose={() => setAskLogin(false)} />}
        {message && (
          <div role="status" className="fixed bottom-[120px] left-1/2 z-90 w-max max-w-[90vw] -translate-x-1/2 rounded-[20px] bg-[#323232] px-[18px] py-2.5 text-center text-[14px] text-white">
            {message}
          </div>
        )}
      </div>
    </StoreContext>
  );
}

function LoginPrompt({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-80 flex items-center justify-center bg-black/35 p-6" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Inicia sesión" onClick={(e) => e.stopPropagation()} className="w-full max-w-[360px] rounded-3xl bg-white p-6 text-center shadow-[0_10px_30px_rgba(0,0,0,0.25)]">
        <h2 className="title text-[26px] font-bold">Inicia sesión para continuar</h2>
        <p className="mb-5 mt-2 text-[15px] text-muted">Con tu cuenta puedes apartar cursos, reservar citas, comprar y guardar favoritos.</p>
        <Link href="/login" autoFocus onClick={onClose} className="flex h-[50px] items-center justify-center rounded-full bg-rose font-bold text-white">
          Iniciar sesión o registrarme
        </Link>
        <button type="button" onClick={onClose} className="mt-2 h-11 w-full text-[14px] font-bold text-rose-deep">Seguir viendo</button>
      </div>
    </div>
  );
}

/** Reemplaza una pantalla personal cuando no hay sesión. */
export function GuestNotice({ text }: { text: string }) {
  const { requireLogin } = useStore();
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <h2 className="title mb-2 text-[28px] font-bold text-page-text">Estás como invitada</h2>
      <p className="max-w-[420px] text-[16px] text-hint">{text}</p>
      <button type="button" onClick={requireLogin} className="mt-6 h-[50px] rounded-full bg-rose px-8 font-bold text-white">Iniciar sesión</button>
    </div>
  );
}
