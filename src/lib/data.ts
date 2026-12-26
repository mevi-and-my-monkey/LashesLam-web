// Acceso a Firebase. Rutas, campos y estados son los mismos que en las apps de Android e iOS:
// cualquier cambio aquí debe hacerse también allá.
import {
  createUserWithEmailAndPassword, GoogleAuthProvider, signInWithEmailAndPassword, signInWithPopup, type User,
} from "firebase/auth";
import {
  arrayRemove, arrayUnion, collection, deleteDoc, deleteField, doc, FieldPath, getDoc, getDocs, onSnapshot, query,
  runTransaction, setDoc, updateDoc, where, writeBatch,
  type DocumentData, type DocumentSnapshot, type Query, type Transaction,
} from "firebase/firestore";
import { deleteObject, getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { AppError, errorMessage, firebase, USE_EMULATORS } from "@/lib/firebase";
import { firstName, isoDate } from "@/lib/format";
import { shrinkPhoto } from "@/lib/image";
import type {
  Category, Course, CourseRequest, ProductOrder, Product, Profile, RemoteSettings, Reservation, Schedule, Service,
} from "@/lib/types";

type OnError = (message: string) => void;
type Unsubscribe = () => void;

const num = (v: unknown) => Number(v) || 0;
const str = (v: unknown) => (typeof v === "string" ? v : "");
const list = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const lines = (v: string) => v.split("\n").map((s) => s.trim()).filter(Boolean);
/** Año y últimos 4 caracteres del id, como en las apps: LL-2026-AB12 */
const folio = (id: string) => `LL-${new Date().getFullYear()}-${id.slice(-4).toUpperCase()}`;

const paths = {
  courses: "data/curse/items",
  products: "data/stock/products",
  productCategories: "data/stock/categories",
  services: "data/service/services",
  serviceCategories: "data/service/categories",
  banners: "data/banners",
};
export type CatalogKind = "courses" | "products" | "services";

/** Valor de `banner` en los cursos que no están ligados a ninguno. */
export const NO_BANNER = 99;

// ---------- Catálogo ----------

function toCourse(id: string, d: DocumentData): Course {
  // Los cursos antiguos guardan el temario en diaUno…diaCinco.
  const legacy = [d.diaUno, d.diaDos, d.diaTres, d.diaCuatro, d.diaCinco].map(str);
  const syllabus = list(d.temarios).filter((t) => t.trim());
  return {
    id,
    title: str(d.titulo),
    cost: num(d.costo),
    deposit: num(d.apartar),
    date: str(d.fecha),
    start: str(d.horaIncio), // así está escrito en Firestore
    end: str(d.horaFin),
    location: str(d.ubicacionNombre),
    lat: typeof d.lat === "number" ? d.lat : null,
    lng: typeof d.lng === "number" ? d.lng : null,
    description: str(d.descripcion),
    syllabus: syllabus.length ? syllabus : legacy.filter((t) => t.trim()),
    instructor: str(d.instructora),
    instructorBio: str(d.instructoraDesc),
    image: str(d.imagen),
    instructorImage: str(d.instructoraImage),
    banner: typeof d.banner === "number" ? d.banner : NO_BANNER,
  };
}

function toProduct(id: string, d: DocumentData): Product {
  const listPrice = num(d.price);
  const actualPrice = num(d.actual_price);
  const price = actualPrice > 0 ? actualPrice : listPrice;
  return {
    id, listPrice, actualPrice, price,
    title: str(d.title),
    oldPrice: listPrice > price ? listPrice : 0,
    stock: typeof d.stock === "number" ? d.stock : null,
    category: str(d.category),
    bestSeller: d.best_selling === true,
    features: lines(str(d.characteristics)),
    description: str(d.description),
    images: list(d.images).filter(Boolean),
  };
}

function toService(id: string, d: DocumentData): Service {
  return {
    id,
    title: str(d.title),
    subtitle: str(d.subtitle),
    hours: num(d.duration),
    price: num(d.price),
    deposit: num(d.deposit),
    category: str(d.category),
    description: str(d.description),
    includes: list(d.includes),
    image: str(d.image),
  };
}

function watch<T>(source: Query, map: (id: string, d: DocumentData) => T, onData: (items: T[]) => void, onError: OnError): Unsubscribe {
  return onSnapshot(
    source,
    (snap) => onData(snap.docs.map((x) => map(x.id, x.data()))),
    (e) => onError(errorMessage(e, "No se pudo cargar la información")),
  );
}

const at = (path: string) => collection(firebase().db, path);
const byName = (a: Category, b: Category) => a.name.localeCompare(b.name, "es");
const toCategory = (id: string, d: DocumentData): Category => ({ id, name: str(d.name) });

export const watchCourses = (cb: (x: Course[]) => void, err: OnError) => watch(at(paths.courses), toCourse, cb, err);
export const watchProducts = (cb: (x: Product[]) => void, err: OnError) => watch(at(paths.products), toProduct, cb, err);
export const watchServices = (cb: (x: Service[]) => void, err: OnError) => watch(at(paths.services), toService, cb, err);
export const watchProductCategories = (cb: (x: Category[]) => void, err: OnError) =>
  watch(at(paths.productCategories), toCategory, (x) => cb(x.sort(byName)), err);
export const watchServiceCategories = (cb: (x: Category[]) => void, err: OnError) =>
  watch(at(paths.serviceCategories), toCategory, (x) => cb(x.sort(byName)), err);
export const watchBanners = (cb: (urls: string[]) => void, err: OnError): Unsubscribe =>
  onSnapshot(doc(firebase().db, paths.banners), (s) => cb(list(s.get("urls"))), (e) => err(errorMessage(e)));

// ---------- Configuración remota ----------

export const DEFAULT_SETTINGS: RemoteSettings = {
  admins: [],
  whatsapp: "5514023853",
  instagram: "https://instagram.com/",
  facebook: "https://facebook.com/",
  shippingCost: 0,
  clabe: "",
  bank: "",
  beneficiary: "",
  locations: [],
};

function parseJson<T>(text: string, fallback: T): T {
  try {
    return JSON.parse(text) as T;
  } catch {
    return fallback;
  }
}

export async function loadSettings(): Promise<RemoteSettings> {
  let get: (key: string) => string;
  if (USE_EMULATORS) {
    // Remote Config no tiene emulador para web: los valores se pasan por variable de entorno.
    const local = parseJson<Record<string, string>>(process.env.NEXT_PUBLIC_EMULATOR_REMOTE_CONFIG ?? "", {});
    get = (key) => local[key] ?? "";
  } else {
    const { fetchAndActivate, getRemoteConfig, getString } = await import("firebase/remote-config");
    const rc = getRemoteConfig(firebase().auth.app);
    rc.settings.minimumFetchIntervalMillis = 5 * 60_000;
    await fetchAndActivate(rc);
    get = (key) => getString(rc, key);
  }
  const d = DEFAULT_SETTINGS;
  return {
    admins: list(parseJson<unknown>(get("list_admin"), [])),
    whatsapp: get("whatsapp_administrador") || d.whatsapp,
    instagram: get("instagram") || d.instagram,
    facebook: get("facebook") || d.facebook,
    shippingCost: num(get("costo_envio")),
    clabe: get("clabe_admi"),
    bank: get("banco_admi"),
    beneficiary: get("beneficiario_admi"),
    locations: parseJson<{ locations?: RemoteSettings["locations"] }>(get("sucursales"), {}).locations ?? [],
  };
}

// ---------- Cuenta ----------

const userDoc = (uid: string) => doc(firebase().db, "users", uid);

export const signIn = (email: string, password: string) =>
  signInWithEmailAndPassword(firebase().auth, email.trim(), password);

export async function register(p: { name: string; email: string; phone: string; address: string; password: string }) {
  const email = p.email.trim();
  const { user } = await createUserWithEmailAndPassword(firebase().auth, email, p.password);
  await setDoc(userDoc(user.uid), {
    name: p.name.trim(), email, uid: user.uid, phone: p.phone, address: p.address, photoUpdatedByUser: false,
  }, { merge: true });
}

export async function signInWithGoogle() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const { user } = await signInWithPopup(firebase().auth, provider);
  const target = userDoc(user.uid);
  const saved = await getDoc(target);
  const data: DocumentData = { uid: user.uid };
  if (user.displayName) data.name = user.displayName;
  if (user.email) data.email = user.email;
  // Una foto elegida por la usuaria no se reemplaza con la de Google.
  if (user.photoURL && saved.get("photoUpdatedByUser") !== true) data.userPhoto = user.photoURL;
  if (!saved.exists()) Object.assign(data, { phone: user.phoneNumber ?? "", address: "", photoUpdatedByUser: false });
  await setDoc(target, data, { merge: true });
}

export const signOut = () => firebase().auth.signOut();

export function watchProfile(user: User, cb: (p: Profile) => void, err: OnError): Unsubscribe {
  return onSnapshot(userDoc(user.uid), (snap) => {
    const d = snap.data() ?? {};
    // Limpieza de contraseñas en texto plano de versiones viejas, igual que en Android.
    if ("password" in d || "confirmPassword" in d) {
      updateDoc(snap.ref, { password: deleteField(), confirmPassword: deleteField() }).catch(() => {});
    }
    cb({
      name: str(d.name) || user.displayName || "",
      email: user.email ?? "",
      phone: str(d.phone),
      address: str(d.address),
      photo: str(d.userPhoto) || user.photoURL || "",
    });
  }, (e) => err(errorMessage(e)));
}

export const saveProfileField = (uid: string, field: "phone" | "address", value: string) =>
  setDoc(userDoc(uid), { [field]: value }, { merge: true });

export async function saveProfilePhoto(uid: string, file: File) {
  const userPhoto = await upload(`users/${uid}/profile.jpg`, file);
  await setDoc(userDoc(uid), { userPhoto, photoUpdatedByUser: true }, { merge: true });
}

// ---------- Favoritos ----------

export type FavoriteType = "COURSE" | "PRODUCT" | "SERVICE";

export const watchFavorites = (uid: string, cb: (ids: string[]) => void, err: OnError) =>
  watch(at(`users/${uid}/favorites`), (id) => id, cb, err);

export const setFavorite = (uid: string, itemId: string, type: FavoriteType, active: boolean) => {
  const target = doc(firebase().db, "users", uid, "favorites", itemId);
  return active ? setDoc(target, { itemId, type }) : deleteDoc(target);
};

// ---------- Solicitudes de cursos ----------

const newest = <T extends { timestamp: number }>(items: T[]) => items.sort((a, b) => b.timestamp - a.timestamp);
const asRequest = (id: string, d: DocumentData) => ({ ...d, requestId: str(d.requestId) || id, timestamp: num(d.timestamp) }) as CourseRequest;

/** Solicitudes pendientes más cursos aceptados de la clienta. */
export function watchMyCourses(uid: string, cb: (x: CourseRequest[]) => void, err: OnError): Unsubscribe {
  let pending: CourseRequest[] | null = null;
  let mine: CourseRequest[] | null = null;
  const emit = () => {
    if (!pending || !mine) return;
    const accepted = mine.filter((c) => c.status === "aceptado");
    const taken = new Set(accepted.map((c) => c.courseId));
    cb(newest([...accepted, ...pending.filter((p) => !taken.has(p.courseId))]));
  };
  const stops = [
    watch(query(at("course_requests"), where("userId", "==", uid)), asRequest, (x) => { pending = x; emit(); }, err),
    watch(at(`users/${uid}/cursos`), asRequest, (x) => { mine = x; emit(); }, err),
  ];
  return () => stops.forEach((stop) => stop());
}

export async function requestCourse(uid: string, profile: Profile, c: Course) {
  const { db } = firebase();
  const target = doc(at("course_requests"));
  const data: CourseRequest = {
    requestId: target.id,
    userId: uid,
    nameUser: firstName(profile.name),
    emailUser: profile.email,
    courseId: c.id,
    courseName: c.title.toUpperCase(),
    status: "pendiente",
    date: c.date,
    schedule: `${c.start} - ${c.end}`,
    timestamp: Date.now(),
    price: String(c.cost),
    location: c.location,
    apartar: String(c.deposit),
  };
  const batch = writeBatch(db);
  batch.set(target, data);
  batch.set(doc(db, "users", uid, "cursos", c.id), data);
  await batch.commit();
}

export const watchPendingCourseRequests = (cb: (x: CourseRequest[]) => void, err: OnError) =>
  watch(query(at("course_requests"), where("status", "==", "pendiente")), asRequest, (x) => cb(newest(x)), err);

export async function approveCourseRequest(requestId: string) {
  const { db } = firebase();
  const source = doc(db, "course_requests", requestId);
  const data = (await getDoc(source)).data();
  if (!data?.userId || !data.courseId) throw new AppError("Solicitud no encontrada");
  const batch = writeBatch(db);
  batch.set(doc(db, "users", data.userId, "cursos", data.courseId), {
    courseId: data.courseId,
    courseName: str(data.courseName),
    date: str(data.date),
    schedule: str(data.schedule),
    status: "aceptado",
    requestId,
    notification: "notCreated",
    timestamp: data.timestamp ?? Date.now(),
    price: str(data.price),
    location: str(data.location),
    apartar: str(data.apartar),
  });
  batch.set(doc(db, "alumnos_inscritos", data.courseId), { courseId: data.courseId });
  batch.set(doc(db, "alumnos_inscritos", data.courseId, "inscritos", requestId), data);
  batch.delete(source);
  await batch.commit();
}

export async function rejectCourseRequest(r: CourseRequest) {
  const { db } = firebase();
  const batch = writeBatch(db);
  batch.delete(doc(db, "course_requests", r.requestId));
  batch.set(doc(db, "users", r.userId, "cursos", r.courseId), { status: "solicitar" }, { merge: true });
  await batch.commit();
}

export type EnrolledCourse = { courseId: string; students: CourseRequest[] };

export async function getEnrolledCourses(): Promise<EnrolledCourse[]> {
  const parents = await getDocs(at("alumnos_inscritos"));
  const all = await Promise.all(parents.docs.map(async (p) => ({
    courseId: p.id,
    students: (await getDocs(at(`alumnos_inscritos/${p.id}/inscritos`))).docs.map((s) => asRequest(s.id, s.data())),
  })));
  return all.filter((c) => c.students.length > 0);
}

// ---------- Órdenes de productos ----------

const asOrder = (id: string, d: DocumentData) => ({
  ...d, orderId: id, items: Array.isArray(d.items) ? d.items : [],
  subtotal: num(d.subtotal), shipping: num(d.shipping), total: num(d.total), timestamp: num(d.timestamp),
}) as ProductOrder;

export const watchMyOrders = (uid: string, cb: (x: ProductOrder[]) => void, err: OnError) =>
  watch(query(at("product_orders"), where("userId", "==", uid)), asOrder, (x) => cb(newest(x)), err);
export const watchAllOrders = (cb: (x: ProductOrder[]) => void, err: OnError) =>
  watch(at("product_orders"), asOrder, (x) => cb(newest(x)), err);

export async function createOrder(order: Omit<ProductOrder, "orderId" | "orderNumber" | "status" | "timestamp">): Promise<ProductOrder> {
  const target = doc(at("product_orders"));
  const data: ProductOrder = { ...order, orderId: target.id, orderNumber: folio(target.id), status: "pendiente", timestamp: Date.now() };
  await setDoc(target, data);
  return data;
}

export const setOrderStatus = (orderId: string, status: string) =>
  updateDoc(doc(firebase().db, "product_orders", orderId), { status });

/** Acepta la orden y descuenta el inventario en una sola operación, para no descontar dos veces. */
export async function acceptOrder(orderId: string, status: "finalizado" | "preparando") {
  const { db } = firebase();
  await runTransaction(db, async (tx) => {
    const orderRef = doc(db, "product_orders", orderId);
    const snap = await tx.get(orderRef);
    if (snap.get("status") !== "pendiente") throw new AppError("La orden ya fue atendida");
    const quantities = new Map<string, number>();
    for (const i of asOrder(orderId, snap.data()!).items) {
      quantities.set(i.productId, (quantities.get(i.productId) ?? 0) + i.quantity);
    }
    const products = await Promise.all([...quantities].map(async ([id, n]) => ({ n, snap: await tx.get(doc(db, paths.products, id)) })));
    for (const p of products) {
      const stock = p.snap.get("stock");
      if (typeof stock === "number") tx.update(p.snap.ref, { stock: Math.max(stock - p.n, 0) });
    }
    tx.update(orderRef, { status });
  });
}

// ---------- Citas ----------

const asReservation = (id: string, d: DocumentData) => ({
  ...d, reservationId: id, price: num(d.price), deposit: num(d.deposit), phoneUser: str(d.phoneUser), timestamp: num(d.timestamp),
}) as Reservation;

export const watchMyReservations = (uid: string, cb: (x: Reservation[]) => void, err: OnError) =>
  watch(query(at("service_reservations"), where("userId", "==", uid)), asReservation, (x) => cb(newest(x)), err);
export const watchAllReservations = (cb: (x: Reservation[]) => void, err: OnError) =>
  watch(at("service_reservations"), asReservation, (x) => cb(newest(x)), err);

export async function getSchedule(serviceId: string): Promise<Schedule> {
  const raw = (await getDoc(doc(firebase().db, "service_availability", serviceId))).get("schedule") ?? {};
  return Object.fromEntries(Object.entries(raw as Record<string, unknown>).map(([date, slots]) => [
    date,
    (Array.isArray(slots) ? slots : [])
      .filter((s) => typeof s?.time === "string")
      .map((s) => ({ time: s.time as string, occupied: s.occupied === true }))
      .sort((a, b) => a.time.localeCompare(b.time)),
  ]));
}

export const saveSchedule = (serviceId: string, schedule: Schedule) =>
  setDoc(doc(firebase().db, "service_availability", serviceId), { schedule });

export async function createReservation(r: Omit<Reservation, "reservationId" | "reservationNumber" | "status" | "timestamp">): Promise<Reservation> {
  const target = doc(at("service_reservations"));
  const data: Reservation = { ...r, reservationId: target.id, reservationNumber: folio(target.id), status: "pendiente_anticipo", timestamp: Date.now() };
  await setDoc(target, data);
  return data;
}

/** La clienta avisa que envió su comprobante. No cambia el horario: solo Laura lo aparta al aceptar. */
export const markReceiptSent = (id: string) =>
  updateDoc(doc(firebase().db, "service_reservations", id), { status: "pendiente" });

/**
 * Cambia el estado de una cita (administradora) y, en la misma operación, su horario:
 * al agendar queda ocupado y, si una agendada se cancela o archiva, vuelve a quedar libre.
 * Así las clientas consultan solo los horarios y nunca las citas de otras personas.
 */
export async function setReservationStatus(r: Reservation, status: "agendado" | "cancelado" | "archivado") {
  const { db } = firebase();
  const sameDay = await getDocs(query(at("service_reservations"), where("date", "==", r.date)));
  const usedByOther = sameDay.docs.map((d) => asReservation(d.id, d.data())).some((x) =>
    x.reservationId !== r.reservationId && x.serviceId === r.serviceId && x.time === r.time && x.status === "agendado");
  await runTransaction(db, async (tx) => {
    const target = doc(db, "service_reservations", r.reservationId);
    const availability = doc(db, "service_availability", r.serviceId);
    const [current, slots] = await Promise.all([tx.get(target), tx.get(availability)]);
    if (status === "agendado") occupy(tx, slots, r, true);
    else if (current.get("status") === "agendado" && !usedByOther) occupy(tx, slots, r, false);
    tx.update(target, { status });
  });
}

function occupy(tx: Transaction, snap: DocumentSnapshot, r: { date: string; time: string }, occupied: boolean) {
  const day = snap.get(new FieldPath("schedule", r.date));
  if (!Array.isArray(day) || !day.some((s) => s?.time === r.time && (s.occupied === true) !== occupied)) return;
  tx.update(snap.ref, new FieldPath("schedule", r.date), day.map((s) => (s?.time === r.time ? { ...s, occupied } : s)));
}

/** Aparta los horarios de citas próximas que se agendaron antes de este cambio o desde una versión anterior de las apps. */
export async function occupyScheduledSlots(reservations: Reservation[]) {
  const { db } = firebase();
  const today = isoDate(new Date());
  for (const r of reservations.filter((x) => x.status === "agendado" && x.date >= today && x.serviceId)) {
    await runTransaction(db, async (tx) => {
      occupy(tx, await tx.get(doc(db, "service_availability", r.serviceId)), r, true);
    });
  }
}

// ---------- Administración del catálogo ----------

async function upload(path: string, file: File) {
  const target = ref(firebase().storage, path);
  const photo = await shrinkPhoto(file);
  await uploadBytes(target, photo, { contentType: photo.type || "image/jpeg" });
  return getDownloadURL(target);
}

/** Una imagen que ya no existe no debe impedir borrar el registro. */
async function removeImage(url: string) {
  if (!url) return;
  try {
    await deleteObject(ref(firebase().storage, url));
  } catch (e) {
    console.warn("No se pudo borrar la imagen", e);
  }
}

export async function saveCourse(c: Course, image: File | null, instructorImage: File | null) {
  const id = c.id || crypto.randomUUID();
  const [imagen, instructoraImage] = await Promise.all([
    image ? upload(`courses/${id}/course.jpg`, image) : c.image,
    instructorImage ? upload(`courses/${id}/instructor.jpg`, instructorImage) : c.instructorImage,
  ]);
  await setDoc(doc(at(paths.courses), id), {
    id,
    titulo: c.title,
    descripcion: c.description,
    horaIncio: c.start,
    horaFin: c.end,
    fecha: c.date,
    costo: String(c.cost),
    apartar: String(c.deposit),
    instructora: c.instructor,
    instructoraDesc: c.instructorBio,
    temarios: c.syllabus,
    imagen,
    instructoraImage,
    ubicacionNombre: c.location || null,
    lat: c.lat,
    lng: c.lng,
    banner: c.banner,
  });
}

export async function saveProduct(p: Product, newImages: File[]) {
  const id = p.id || crypto.randomUUID();
  const stamp = Date.now(); // nombre único: no pisa fotos que ya estaban
  const added = await Promise.all(newImages.map((f, i) => upload(`products/${id}/image_${stamp}_${i}.jpg`, f)));
  await setDoc(doc(at(paths.products), id), {
    id,
    title: p.title,
    price: p.listPrice,
    actual_price: p.actualPrice,
    best_selling: p.bestSeller,
    category: p.category,
    description: p.description,
    characteristics: p.features.join("\n"),
    stock: p.stock,
    images: [...p.images, ...added],
  });
}

export async function saveService(s: Service, image: File | null) {
  const id = s.id || crypto.randomUUID();
  await setDoc(doc(at(paths.services), id), {
    id,
    title: s.title,
    subtitle: s.subtitle,
    duration: s.hours,
    price: s.price,
    deposit: s.deposit,
    category: s.category,
    description: s.description,
    includes: s.includes,
    image: image ? await upload(`services/${id}/service.jpg`, image) : s.image,
  });
}

export async function deleteItem(kind: CatalogKind, id: string, images: string[]) {
  await deleteDoc(doc(at(paths[kind]), id));
  await Promise.all(images.map(removeImage));
}

export async function addBanner(file: File) {
  const url = await upload(`banners/${Date.now()}.jpg`, file);
  await setDoc(doc(firebase().db, paths.banners), { urls: arrayUnion(url) }, { merge: true });
}

export async function removeBanner(url: string) {
  await updateDoc(doc(firebase().db, paths.banners), { urls: arrayRemove(url) });
  await removeImage(url);
}
