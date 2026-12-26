// Datos de ejemplo tomados del diseño.
// Más adelante estas funciones leerán de Firestore (el mismo proyecto que la app Android).

export type Tone = "rose" | "plum" | "gold" | "pink";

export type Course = {
  id: string;
  title: string;
  cost: number;
  deposit: number;
  date: string;
  shortDate: string;
  start: string;
  end: string;
  location: string;
  description: string;
  syllabus: string[];
  instructor: string;
  instructorBio: string;
  tone: Tone;
};

export type Product = {
  id: string;
  title: string;
  /** Precio anterior; 0 si no hay descuento. */
  oldPrice: number;
  price: number;
  stock: number;
  category: string;
  bestSeller: boolean;
  features: string[];
  description: string;
  tone: Tone;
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
  tone: Tone;
};

export const PRODUCT_CATEGORIES = ["Todos", "Cuidado", "Herramientas", "Adhesivos", "Skincare"];
export const SERVICE_CATEGORIES = ["Todos", "Pestañas", "Cejas"];

const LAURA = {
  instructor: "Laura Mejía",
  instructorBio: "Lash artist certificada con más de 8 años de experiencia formando profesionales.",
};

const COURSES: Course[] = [
  { id: "c1", title: "Lash Lifting Profesional", cost: 3500, deposit: 800, date: "19 Diciembre, 2026", shortDate: "19/12/2026", start: "10:00", end: "16:00", location: "Iguala, Gro", description: "Aprende desde cero la técnica de levantado de pestañas: diagnóstico, selección de moldes, tiempos de procesado y cuidados posteriores. Incluye kit de práctica y certificado.", syllabus: ["Anatomía de la pestaña y diagnóstico", "Técnica de aplicación y práctica en modelo"], ...LAURA, tone: "rose" },
  { id: "c2", title: "Extensiones Clásicas", cost: 5000, deposit: 1000, date: "9–10 Enero, 2027", shortDate: "09/01/2027", start: "09:00", end: "15:00", location: "Iguala, Gro", description: "Certificación en técnica clásica pelo a pelo. Aislamiento, mapeo de diseño, adhesivos y retiro seguro.", syllabus: ["Materiales, adhesivos y mapeo", "Aplicación pelo a pelo en modelo real"], ...LAURA, tone: "plum" },
  { id: "c3", title: "Volumen Ruso Avanzado", cost: 6000, deposit: 1500, date: "23–24 Enero, 2027", shortDate: "23/01/2027", start: "10:00", end: "17:00", location: "Taxco, Gro", description: "Domina la creación de abanicos, volumen ruso y mega volumen para looks intensos y ligeros.", syllabus: ["Creación de abanicos 3D a 6D", "Diseños de volumen y mega volumen"], ...LAURA, tone: "gold" },
  { id: "c4", title: "Diseño de Cejas Profesional", cost: 2000, deposit: 500, date: "6 Febrero, 2027", shortDate: "06/02/2027", start: "11:00", end: "15:30", location: "Iguala, Gro", description: "Visagismo, diseño, tinte y laminado de cejas para resultados naturales y definidos.", syllabus: ["Visagismo y diseño a medida"], ...LAURA, tone: "pink" },
];

const PRODUCTS: Product[] = [
  { id: "p1", title: "Kit de limpieza para extensiones", oldPrice: 340, price: 280, stock: 12, category: "Cuidado", bestSeller: true, features: ["Espuma 50 ml", "Cepillo suave"], description: "Espuma y cepillo para el cuidado diario de tus extensiones. Retira grasa y residuos sin dañar el adhesivo.", tone: "rose" },
  { id: "p2", title: "Sérum de crecimiento", oldPrice: 0, price: 380, stock: 8, category: "Cuidado", bestSeller: true, features: ["3 ml", "Uso nocturno"], description: "Fortalece y estimula el crecimiento natural de pestañas y cejas.", tone: "plum" },
  { id: "p3", title: "Peine y cepillo de pestañas", oldPrice: 0, price: 120, stock: 30, category: "Herramientas", bestSeller: false, features: ["Doble punta"], description: "Herramienta esencial para peinar y separar las pestañas a diario.", tone: "gold" },
  { id: "p4", title: "Parches de gel bajo ojos", oldPrice: 180, price: 150, stock: 0, category: "Herramientas", bestSeller: false, features: ["50 pares"], description: "Comodidad y protección durante el servicio.", tone: "pink" },
  { id: "p5", title: "Adhesivo profesional", oldPrice: 0, price: 450, stock: 5, category: "Adhesivos", bestSeller: true, features: ["5 ml", "Secado 1–2 s"], description: "Fijación de larga duración para extensiones, baja emisión de vapores.", tone: "rose" },
  { id: "p6", title: "Espuma limpiadora facial", oldPrice: 0, price: 300, stock: 14, category: "Skincare", bestSeller: false, features: ["150 ml"], description: "Limpieza suave antes de cada servicio.", tone: "plum" },
];

const SERVICES: Service[] = [
  { id: "s1", title: "Pestañas Clásicas", subtitle: "Pelo a pelo, look natural", hours: 2, price: 650, deposit: 200, category: "Pestañas", description: "Extensión aplicada pelo a pelo sobre cada pestaña natural para un efecto discreto y elegante.", includes: ["Diagnóstico y diseño de mirada", "Aplicación pelo a pelo", "Kit de limpieza de cortesía"], tone: "rose" },
  { id: "s2", title: "Pestañas Híbridas", subtitle: "Pelo a pelo + volumen", hours: 2, price: 750, deposit: 200, category: "Pestañas", description: "Combinación de técnica clásica y volumen para una mirada con textura.", includes: ["Diseño personalizado", "Mezcla clásica + abanicos", "Peinado final"], tone: "plum" },
  { id: "s3", title: "Volumen Ruso", subtitle: "Abanicos ligeros, mirada intensa", hours: 3, price: 850, deposit: 250, category: "Pestañas", description: "Abanicos hechos a mano para un volumen intenso sin peso.", includes: ["Abanicos 3D a 6D", "Diseño de mirada", "Peinado final"], tone: "gold" },
  { id: "s4", title: "Lash Lifting", subtitle: "Levanta tu pestaña natural", hours: 1, price: 500, deposit: 150, category: "Pestañas", description: "Curvatura y tinte de tu pestaña natural, dura de 6 a 8 semanas.", includes: ["Lifting", "Tinte", "Nutrición con keratina"], tone: "pink" },
  { id: "s5", title: "Laminado de Cejas", subtitle: "Forma, tinte y laminado", hours: 1, price: 400, deposit: 100, category: "Cejas", description: "Peinado y fijación de cejas para un efecto lleno y definido.", includes: ["Diseño", "Laminado", "Tinte"], tone: "rose" },
];

export async function getCourses(): Promise<Course[]> {
  return COURSES;
}

export async function getProducts(): Promise<Product[]> {
  return PRODUCTS;
}

export async function getServices(): Promise<Service[]> {
  return SERVICES;
}
