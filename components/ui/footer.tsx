import Link from "next/link";
import { Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#8B7355] text-white/90 py-12 mt-auto">
      <div className="section-container">
        <div className="grid md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">EquilibraNatura</h3>
            <p className="text-white/70 text-sm leading-relaxed">
              Tu espacio de acompañamiento hacia el equilibrio.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">Enlaces</h3>
            <div className="space-y-2">
              <Link href="/faq" className="block text-white/70 hover:text-white transition-colors text-sm">
                Preguntas Frecuentes
              </Link>
              <Link href="/contacto" className="block text-white/70 hover:text-white transition-colors text-sm">
                Contacto
              </Link>
            </div>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">Contacto</h3>
            <p className="text-white/70 text-sm">
              drrubisel@thelambcentronaturista.com
            </p>
          </div>
        </div>
        <div className="border-t border-white/20 mt-8 pt-8 text-center space-y-2">
          <p className="text-white/60 text-sm flex items-center justify-center gap-1">
            Hecho con <Heart className="w-4 h-4 text-[#C4785A]" /> para tu bienestar
          </p>
          <p className="text-white/50 text-xs">
            Desarrollado por{" "}
            <a 
              href="https://thelambcentronaturista.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-white/70 hover:text-white transition-colors"
            >
              The Lamb Centro Naturista
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
