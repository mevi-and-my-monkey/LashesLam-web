// Modelos de la web. Los nombres de los campos en Firestore se traducen en `data.ts`.

export type Course = {
  id: string;
  title: string;
  cost: number;
  deposit: number;
  /** dd/MM/yyyy */
  date: string;
  start: string;
  end: string;
  location: string;
  lat: number | null;
  lng: number | null;
  description: string;
  syllabus: string[];
  instructor: string;
  instructorBio: string;
  image: string;
  instructorImage: string;
  /** Posición del banner que abre este curso; 99 = ninguno. */
  banner: number;
};

export type Product = {
  id: string;
  title: string;
  /** Precio normal y precio actual, tal como los captura la administradora. */
  listPrice: number;
  actualPrice: number;
  /** Precio que se cobra. */
  price: number;
  /** Precio tachado; 0 si no hay descuento. */
  oldPrice: number;
  /** null = sin inventario gestionado, siempre disponible. */
  stock: number | null;
  category: string;
  bestSeller: boolean;
  features: string[];
  description: string;
  images: string[];
};

export type Service = {
  id: string;
  title: string;
  subtitle: string;
  hours: number;
  price: number;
  deposit: number;
  category: string;
  description: string;
  includes: string[];
  image: string;
};

export type Category = { id: string; name: string };
export type Slot = { time: string; occupied: boolean };
/** Fecha yyyy-MM-dd → horarios de ese día. */
export type Schedule = Record<string, Slot[]>;

export type Profile = {
  name: string;
  email: string;
  phone: string;
  address: string;
  photo: string;
};

export type CourseStatus = "solicitar" | "pendiente" | "aceptado";

export type CourseRequest = {
  requestId: string;
  userId: string;
  nameUser: string;
  emailUser: string;
  courseId: string;
  courseName: string;
  status: string;
  date: string;
  schedule: string;
  timestamp: number;
  price: string;
  location: string;
  apartar: string;
  userPhoto?: string;
};

export type CartItem = {
  productId: string;
  title: string;
  category: string;
  imageUrl: string;
  price: number;
  quantity: number;
};

export type DeliveryType = "recoger" | "domicilio";

export type ProductOrder = {
  orderId: string;
  orderNumber: string;
  userId: string;
  nameUser: string;
  emailUser: string;
  status: string;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
  deliveryType: string;
  address: string;
  timestamp: number;
};

export type Reservation = {
  reservationId: string;
  reservationNumber: string;
  serviceId: string;
  serviceName: string;
  durationLabel: string;
  price: number;
  deposit: number;
  userId: string;
  nameUser: string;
  emailUser: string;
  phoneUser: string;
  date: string;
  dateLabel: string;
  time: string;
  status: string;
  timestamp: number;
};

/** Valores de Remote Config, los mismos que usan las apps. */
export type RemoteSettings = {
  admins: string[];
  whatsapp: string;
  instagram: string;
  facebook: string;
  shippingCost: number;
  clabe: string;
  bank: string;
  beneficiary: string;
  locations: { name: string; lat: number; lng: number }[];
};
