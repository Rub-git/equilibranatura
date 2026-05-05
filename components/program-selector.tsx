"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Users, Heart, Star, CheckCircle, ArrowRight } from "lucide-react";
import { Loading } from "@/components/ui/loading";

const programs = [
  {
    id: "GRUPAL",
    name: "Grupal Acompañada",
    price: 197,
    description: "Comparte el proceso con otras personas que también buscan su equilibrio.",
    features: [
      "Acceso a todas las fases del programa",
      "Sesiones grupales semanales",
      "Comunidad de apoyo",
      "Recursos descargables"
    ],
    icon: Users,
    color: "bg-[#8B9A7D]"
  },
  {
    id: "INDIVIDUAL",
    name: "Individual Base",
    price: 397,
    description: "Un acompañamiento más cercano, a tu propio ritmo.",
    features: [
      "Todo lo de Grupal",
      "Sesiones individuales quincenales",
      "Plan personalizado",
      "Soporte prioritario"
    ],
    icon: Heart,
    color: "bg-[#C4785A]",
    featured: true
  },
  {
    id: "PREMIUM",
    name: "Premium Personalizada",
    price: 697,
    description: "El máximo nivel de atención y personalización.",
    features: [
      "Todo lo de Individual",
      "Sesiones semanales 1:1",
      "Acceso directo por mensajes",
      "Ajustes continuos"
    ],
    icon: Star,
    color: "bg-[#8B7355]"
  }
];

export function ProgramSelector() {
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [userProgram, setUserProgram] = useState<string | null>(null);

  useEffect(() => {
    const checkUser = async () => {
      try {
        const res = await fetch("/api/user");
        if (res.ok) {
          const user = await res.json();
          if (user?.programType) {
            setUserProgram(user.programType);
            setSelected(user.programType);
          }
          if (user?.hasCompletedForm && user?.hasPaid) {
            router.replace("/dashboard");
            return;
          }
        }
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    checkUser();
  }, [router]);

  const handleContinue = async () => {
    if (!selected) return;
    setSubmitting(true);

    try {
      const res = await fetch("/api/user/select-program", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ programType: selected }),
      });

      if (res.ok) {
        router.push("/formulario-salud");
      }
    } catch (err) {
      console.error(err);
    }
    setSubmitting(false);
  };

  if (loading) {
    return <Loading message="Cargando..." />;
  }

  return (
    <div className="section-container">
      <div className="text-center mb-12">
        <h1 className="text-3xl md:text-4xl font-serif text-[#8B7355] mb-4">
          Elige tu nivel de acompañamiento
        </h1>
        <p className="text-[#5D5348]/80 max-w-2xl mx-auto">
          Selecciona el programa que mejor se adapte a tus necesidades.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-12">
        {programs.map((program, i) => (
          <motion.div
            key={program.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`card cursor-pointer transition-all duration-300 h-full flex flex-col ${
              selected === program.id
                ? 'ring-2 ring-[#C4785A] shadow-lg'
                : 'hover:shadow-md'
            } ${program.featured ? 'relative' : ''}`}
            onClick={() => setSelected(program.id)}
          >
            {program.featured && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-[#C4785A] text-white text-xs rounded-full">
                Más popular
              </span>
            )}
            <div className={`w-12 h-12 rounded-lg ${program.color} flex items-center justify-center mb-4`}>
              <program.icon className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-[#8B7355] mb-2">{program.name}</h3>
            <p className="text-[#5D5348]/70 text-sm mb-4">{program.description}</p>
            <div className="mb-6">
              <span className="text-3xl font-bold text-[#C4785A]">${program.price}</span>
              <span className="text-[#5D5348]/60 text-sm"> USD</span>
            </div>
            <ul className="space-y-2 mb-6 flex-1">
              {program.features.map((feature, j) => (
                <li key={j} className="flex items-start gap-2 text-sm text-[#5D5348]/80">
                  <CheckCircle className="w-4 h-4 text-[#8B9A7D] flex-shrink-0 mt-0.5" />
                  {feature}
                </li>
              ))}
            </ul>
            <div className={`w-full py-2 text-center rounded-lg transition-colors ${
              selected === program.id
                ? 'bg-[#C4785A] text-white'
                : 'bg-[#F5EDE6] text-[#8B7355]'
            }`}>
              {selected === program.id ? 'Seleccionado' : 'Seleccionar'}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="text-center">
        <button
          onClick={handleContinue}
          disabled={!selected || submitting}
          className="btn-primary inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? 'Guardando...' : 'Continuar al formulario'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
