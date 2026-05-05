"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, HelpCircle } from "lucide-react";

const faqs = [
  {
    question: "¿Qué hace diferente a este programa?",
    answer: "Este programa se basa en el acompañamiento respetuoso, sin promesas de resultados rápidos ni métodos extremos. Trabajamos con el cuerpo, no contra él, respetando los tiempos de cada persona."
  },
  {
    question: "¿Cuánto tiempo dura el programa?",
    answer: "Las cuatro fases están diseñadas para completarse en aproximadamente 12-16 semanas, pero el ritmo se adapta a cada persona. No hay presión por terminar en un tiempo específico."
  },
  {
    question: "¿Necesito experiencia previa?",
    answer: "No se requiere ninguna experiencia previa. El programa está diseñado para acompañarte desde donde estés, sin importar tu historial o intentos anteriores."
  },
  {
    question: "¿Este programa reemplaza la atención médica?",
    answer: "No. Este programa es un acompañamiento complementario y NO reemplaza la consulta médica. Si tienes condiciones de salud específicas, te recomendamos consultar con tu médico."
  },
  {
    question: "¿Qué incluye cada nivel de programa?",
    answer: "Todos los niveles incluyen acceso a las cuatro fases y recursos descargables. La diferencia está en el nivel de acompañamiento personalizado: grupal, individual quincenal, o individual semanal con soporte continuo."
  },
  {
    question: "¿Puedo pagar en cuotas?",
    answer: "Sí, ofrecemos opciones de pago único o en 2 cuotas sin interés. En casos especiales, se puede habilitar el pago en 3 cuotas previa solicitud."
  },
  {
    question: "¿Qué pasa si necesito pausar el programa?",
    answer: "Entendemos que la vida tiene imprevistos. Si necesitas pausar tu participación, puedes solicitarlo y retomaremos cuando estés listo/a."
  },
  {
    question: "¿Cómo son las sesiones de acompañamiento?",
    answer: "Las sesiones se realizan por videollamada en horarios coordinados. Son espacios seguros para revisar tu proceso, resolver dudas y ajustar el camino según tus necesidades."
  }
];

export function FAQContent() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <>
      <section className="py-20 bg-gradient-to-br from-[#FDF8F4] to-[#F5EDE6]">
        <div className="section-container">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#8B9A7D]/10 text-[#6B7A5D] text-sm mb-6">
              <HelpCircle className="w-4 h-4" />
              Preguntas Frecuentes
            </span>
            <h1 className="text-4xl md:text-5xl font-serif text-[#8B7355] mb-6">
              Resolvemos tus dudas
            </h1>
            <p className="text-[#5D5348]/80 text-lg">
              Aquí encontrarás respuestas a las preguntas más comunes sobre el programa.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="section-container">
          <div className="max-w-3xl mx-auto space-y-4">
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="card cursor-pointer"
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-[#8B7355] pr-4">
                    {faq.question}
                  </h3>
                  <motion.div
                    animate={{ rotate: openIndex === index ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronDown className="w-5 h-5 text-[#C4785A] flex-shrink-0" />
                  </motion.div>
                </div>
                <AnimatePresence>
                  {openIndex === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <p className="text-[#5D5348]/70 mt-4 pt-4 border-t border-[#D4A574]/20">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
