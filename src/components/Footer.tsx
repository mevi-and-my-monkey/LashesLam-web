import Image from "next/image";
import Link from "next/link";
import { SOCIAL, waLink } from "@/lib/site";

export function Footer() {
  return (
    <footer className="mt-auto bg-ink px-8 pb-8 pt-12 text-[#e9ddd4]">
      <div className="mx-auto flex max-w-[1320px] flex-wrap justify-between gap-10">
        <div className="flex max-w-[320px] flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <Image src="/logo.webp" alt="LashesLam" width={34} height={34} className="rounded-full" />
            <span className="font-serif text-xl font-semibold italic text-white">LashesLam</span>
          </div>
          <p className="text-[13px] leading-relaxed text-footer-muted">
            By Laura Mejía — estudio de belleza especializado en pestañas y cejas.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 text-sm">
          <span className="mb-1 font-bold text-white">Explorar</span>
          <Link href="/servicios" className="text-footer-text hover:text-white">Servicios</Link>
          <Link href="/cursos" className="text-footer-text hover:text-white">Cursos</Link>
          <Link href="/tienda" className="text-footer-text hover:text-white">Tienda</Link>
        </div>

        <div className="flex flex-col gap-2.5 text-sm">
          <span className="mb-1 font-bold text-white">Síguenos</span>
          <a href={SOCIAL.instagram} className="text-footer-text hover:text-white">Instagram</a>
          <a href={SOCIAL.facebook} className="text-footer-text hover:text-white">Facebook</a>
          <a
            href={waLink("Hola, quiero más información de LashesLam")}
            target="_blank"
            rel="noopener noreferrer"
            className="text-footer-text hover:text-white"
          >
            WhatsApp
          </a>
        </div>
      </div>
      <div className="mx-auto mt-8 max-w-[1320px] border-t border-footer-line pt-5 text-xs text-[#9a8d81]">
        © 2026 LashesLam. Todos los derechos reservados.
      </div>
    </footer>
  );
}
