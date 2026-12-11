// Datos de ejemplo tomados del diseño.
// Más adelante estas funciones leerán de Firestore (el mismo proyecto que la app Android).

export type Tone = "rose" | "plum" | "gold" | "pink";

export type Service = {
  id: string;
  name: string;
  desc: string;
  price: string;
  duration: string;
  tone: Tone;
};

export type Course = {
  id: string;
  name: string;
  desc: string;
  price: string;
  meta: string;
  tone: Tone;
};

export type Product = {
  id: string;
  name: string;
  desc: string;
  price: string;
  tone: Tone;
};

const SERVICES: Service[] = [
  { id: "s1", name: "Extensiones Clásicas", desc: "Efecto natural, pelo a pelo, look discreto y elegante.", price: "$650 MXN", duration: "2 h", tone: "rose" },
  { id: "s2", name: "Extensiones Volumen Ruso", desc: "Abanicos ligeros para una mirada intensa y voluminosa.", price: "$850 MXN", duration: "2.5 h", tone: "plum" },
  { id: "s3", name: "Lash Lifting", desc: "Levanta tu pestaña natural sin necesidad de extensiones.", price: "$500 MXN", duration: "1 h", tone: "gold" },
  { id: "s4", name: "Diseño y Laminado de Cejas", desc: "Forma, tinte y laminado para cejas perfectamente definidas.", price: "$400 MXN", duration: "45 min", tone: "pink" },
  { id: "s5", name: "Retoque de Extensiones", desc: "Mantenimiento para conservar el volumen y la duración.", price: "$400 MXN", duration: "1 h", tone: "rose" },
];

const COURSES: Course[] = [
  { id: "c1", name: "Curso de Lash Lifting", desc: "Aprende la técnica de levantado de pestañas desde cero.", price: "$3,500 MXN", meta: "Laura Mejía · 2 días", tone: "gold" },
  { id: "c2", name: "Extensiones de Pestañas Clásicas", desc: "Certificación en técnica clásica pelo a pelo.", price: "$5,000 MXN", meta: "Nivel básico · 3 días", tone: "plum" },
  { id: "c3", name: "Volumen Ruso Avanzado", desc: "Domina los abanicos y el volumen para looks intensos.", price: "$6,000 MXN", meta: "Nivel avanzado · 3 días", tone: "rose" },
  { id: "c4", name: "Diseño de Cejas Profesional", desc: "Técnicas de diseño, tinte y laminado de cejas.", price: "$2,000 MXN", meta: "Nivel avanzado · 1 día", tone: "pink" },
];

const PRODUCTS: Product[] = [
  { id: "p1", name: "Kit de limpieza para extensiones", desc: "Espuma y cepillo para el cuidado diario.", price: "$250 MXN", tone: "rose" },
  { id: "p2", name: "Sérum para crecimiento de pestañas", desc: "Fortalece y estimula el crecimiento natural.", price: "$380 MXN", tone: "plum" },
  { id: "p3", name: "Peine y cepillo para pestañas", desc: "Herramienta esencial para el mantenimiento diario.", price: "$120 MXN", tone: "gold" },
  { id: "p4", name: "Parche de gel bajo ojos", desc: "Comodidad y protección durante el servicio.", price: "$150 MXN", tone: "pink" },
  { id: "p5", name: "Adhesivo profesional", desc: "Fijación de larga duración para extensiones.", price: "$450 MXN", tone: "rose" },
  { id: "p6", name: "Espuma limpiadora facial", desc: "Limpieza suave antes de cada servicio.", price: "$300 MXN", tone: "plum" },
];

export async function getServices(): Promise<Service[]> {
  return SERVICES;
}

export async function getCourses(): Promise<Course[]> {
  return COURSES;
}

export async function getProducts(): Promise<Product[]> {
  return PRODUCTS;
}
