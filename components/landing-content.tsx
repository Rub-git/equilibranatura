"use client";

import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import Link from "next/link";
import { 
  Heart, 
  Leaf, 
  Users, 
  Star, 
  ArrowRight, 
  CheckCircle,
  Sparkles,
  Clock,
  Shield,
  Target,
  Zap,
  Anchor,
  UserPlus,
  Eye,
  CalendarCheck,
  Footprints,
  ChevronDown
} from "lucide-react";

function AnimatedSection({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 });
  
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function LandingContent() {
  const programs = [
    {
      name: "Grupal Acompañada",
      price: 197,
      description: "Comparte el proceso con otras personas que también buscan su equilibrio.",
      features: [
        "Acceso a todas las fases del programa",
        "Sesiones grupales semanales",
        "Comunidad de apoyo",
        "Recursos del sistema"
      ],
      icon: Users,
      color: "bg-[#8B9A7D]"
    },
    {
      name: "Individual Base",
      price: 397,
      description: "Un acompañamiento más cercano, adaptado a tu propio ritmo.",
      features: [
        "Todo lo del nivel grupal",
        "Sesiones individuales quincenales",
        "Plan personalizado",
        "Soporte prioritario"
      ],
      icon: Heart,
      color: "bg-[#C4785A]",
      featured: true
    },
    {
      name: "Premium Personalizada",
      price: 697,
      description: "El nivel más profundo de acompañamiento y personalización.",
      features: [
        "Todo lo del nivel individual",
        "Sesiones semanales 1:1",
        "Contacto directo por mensajes",
        "Ajustes continuos del proceso"
      ],
      icon: Star,
      color: "bg-[#8B7355]"
    }
  ];

  const phases = [
    { 
      name: "RESET", 
      title: "Preparar el terreno",
      description: "Reducir la carga del organismo y comenzar a escuchar las señales del cuerpo.",
      icon: Leaf
    },
    { 
      name: "NUTRIR", 
      title: "Restaurar la función",
      description: "Apoyar al cuerpo con nutrición y recursos naturales para recuperar energía y equilibrio.",
      icon: Heart
    },
    { 
      name: "ACTIVAR", 
      title: "Estimular sin forzar",
      description: "Introducir movimiento y estímulos que ayudan al cuerpo a recuperar vitalidad.",
      icon: Zap
    },
    { 
      name: "SOSTENER", 
      title: "Mantener el equilibrio",
      description: "Integrar los cambios y sostener una relación más estable con tu salud.",
      icon: Anchor
    },
  ];

  const targetAudience = [
    "sienten inflamación o cansancio frecuente",
    "han probado dietas o programas sin resultados duraderos",
    "quieren mejorar su bienestar de forma natural",
    "buscan acompañamiento sin presión ni exigencias extremas",
    "desean reconectar con el equilibrio natural de su cuerpo"
  ];

  return (
    <>
      {/* Hero Section */}
      <section className="relative py-20 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#FDF8F4] via-[#F5EDE6] to-[#FDF8F4]" />
        <div className="section-container relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl mx-auto text-center"
          >
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif text-[#8B7355] mb-3 leading-tight">
              Encuentra tu <span className="text-[#C4785A]">equilibrio</span> natural
            </h1>
            <p className="text-base md:text-lg text-[#8B7355]/70 mb-6">
              Sistema de regulación natural diseñado para acompañar al cuerpo sin presión.
            </p>
            <div className="space-y-4 mb-10">
              <p className="text-lg md:text-xl text-[#5D5348] leading-relaxed">
                Cuando el cuerpo recupera su equilibrio, muchas cosas comienzan a cambiar:
                más energía, menos inflamación y una relación más tranquila con tu salud.
              </p>
              <p className="text-base md:text-lg text-[#5D5348]/80 leading-relaxed">
                EquilibraNatura es un sistema de regulación natural que acompaña a tu cuerpo
                sin empujarlo ni exigirle, respetando tu ritmo.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/evaluacion" className="btn-primary inline-flex items-center gap-2 justify-center">
                Hacer evaluación gratuita
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="#filosofia" className="btn-outline inline-flex items-center gap-2 justify-center">
                Conocer más
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Philosophy Section */}
      <section id="filosofia" className="py-20 bg-white">
        <div className="section-container">
          <AnimatedSection className="max-w-3xl mx-auto text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-serif text-[#8B7355] mb-6">
              Una filosofía diferente
            </h2>
            <p className="text-[#5D5348]/80 text-lg leading-relaxed">
              Este no es un programa de resultados rápidos ni promesas milagro.
              Es un espacio de acompañamiento donde aprenderás a escuchar tu cuerpo 
              y encontrar lo que realmente funciona para ti.
            </p>
          </AnimatedSection>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { 
                icon: Clock, 
                title: "Sin prisa", 
                desc: "Cada proceso tiene su propio tiempo. No hay presiones ni plazos artificiales." 
              },
              { 
                icon: Shield, 
                title: "Sin promesas vacías", 
                desc: "No prometemos milagros. Ofrecemos herramientas y acompañamiento real." 
              },
              { 
                icon: Sparkles, 
                title: "Personalizado", 
                desc: "Tu cuerpo, tu historia y tus necesidades son únicas. Cada camino de regulación es diferente." 
              },
            ].map((item, i) => (
              <AnimatedSection key={i}>
                <div className="card text-center h-full">
                  <div className="w-14 h-14 rounded-full bg-[#D4A574]/20 flex items-center justify-center mx-auto mb-4">
                    <item.icon className="w-7 h-7 text-[#C4785A]" />
                  </div>
                  <h3 className="text-xl font-semibold text-[#8B7355] mb-3">{item.title}</h3>
                  <p className="text-[#5D5348]/70">{item.desc}</p>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Target Audience Section */}
      <section className="py-20 bg-[#F5EDE6]/30">
        <div className="section-container">
          <AnimatedSection className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-serif text-[#8B7355] mb-6">
                ¿Para quién es este proceso?
              </h2>
              <p className="text-[#5D5348]/80 text-lg">
                EquilibraNatura está pensado para personas que:
              </p>
            </div>
            
            <div className="bg-white rounded-2xl p-8 md:p-10 shadow-sm">
              <ul className="space-y-4">
                {targetAudience.map((item, i) => (
                  <motion.li 
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    viewport={{ once: true }}
                    className="flex items-start gap-3 text-[#5D5348]"
                  >
                    <Target className="w-5 h-5 text-[#C4785A] flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Phases Section */}
      <section className="py-20 bg-white">
        <div className="section-container">
          <AnimatedSection className="text-center mb-16">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#8B9A7D]/10 text-[#6B7A5D] text-sm mb-4">
              Las fases del proceso
            </span>
            <h2 className="text-3xl md:text-4xl font-serif text-[#8B7355] mb-6">
              Un proceso simple y progresivo
            </h2>
            <p className="text-[#5D5348]/80 max-w-2xl mx-auto">
              Un recorrido estructurado pero flexible, diseñado para acompañar al cuerpo paso a paso.
            </p>
          </AnimatedSection>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {phases.map((phase, i) => (
              <AnimatedSection key={i}>
                <div className="card relative h-full border-t-4 border-t-[#C4785A]/30 hover:border-t-[#C4785A] transition-colors">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-[#C4785A]/10 flex items-center justify-center">
                      <phase.icon className="w-5 h-5 text-[#C4785A]" />
                    </div>
                    <span className="text-xs font-semibold text-[#C4785A] uppercase tracking-wide">
                      {phase.name}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-[#8B7355] mb-2">{phase.title}</h3>
                  <p className="text-sm text-[#5D5348]/70 leading-relaxed">{phase.description}</p>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-[#F5EDE6]/30">
        <div className="section-container">
          <AnimatedSection className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-serif text-[#8B7355] mb-6">
              ¿Cómo funciona?
            </h2>
          </AnimatedSection>

          <div className="max-w-3xl mx-auto">
            {[
              {
                num: "1",
                icon: UserPlus,
                title: "Te registras en el programa",
                desc: "Accedes a la plataforma EquilibraNatura y comienzas tu proceso."
              },
              {
                num: "2",
                icon: Eye,
                title: "Conoces tu punto de partida",
                desc: "El sistema te ayuda a observar tu energía, tus hábitos y cómo responde tu cuerpo."
              },
              {
                num: "3",
                icon: CalendarCheck,
                title: "Sigues el proceso de regulación",
                desc: "Cada día recibes propuestas simples adaptadas a tu fase y a tu capacidad."
              },
              {
                num: "4",
                icon: Footprints,
                title: "Avanzas a tu propio ritmo",
                desc: "El sistema acompaña tu proceso sin presión, respetando el ritmo de tu cuerpo."
              }
            ].map((step, i) => (
              <AnimatedSection key={i}>
                <div className="flex gap-4 md:gap-6 mb-8 last:mb-0">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 rounded-full bg-[#C4785A] text-white flex items-center justify-center font-semibold text-lg">
                      {step.num}
                    </div>
                  </div>
                  <div className="pt-1">
                    <div className="flex items-center gap-2 mb-2">
                      <step.icon className="w-5 h-5 text-[#8B9A7D]" />
                      <h3 className="text-lg font-semibold text-[#8B7355]">{step.title}</h3>
                    </div>
                    <p className="text-[#5D5348]/70">{step.desc}</p>
                  </div>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Signals Section */}
      <section className="py-20 bg-white">
        <div className="section-container">
          <AnimatedSection className="max-w-3xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-3xl md:text-4xl font-serif text-[#8B7355] mb-6">
                Un enfoque basado en acompañamiento real
              </h2>
              <p className="text-[#5D5348]/80 text-lg">
                EquilibraNatura combina:
              </p>
            </div>

            <div className="bg-[#F5EDE6]/50 rounded-2xl p-8 md:p-10">
              <ul className="space-y-4 mb-8">
                {[
                  "nutrición natural",
                  "terapias de apoyo",
                  "regulación del ritmo del cuerpo",
                  "acompañamiento humano"
                ].map((item, i) => (
                  <motion.li 
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    viewport={{ once: true }}
                    className="flex items-center gap-3 text-[#5D5348]"
                  >
                    <CheckCircle className="w-5 h-5 text-[#8B9A7D] flex-shrink-0" />
                    <span>{item}</span>
                  </motion.li>
                ))}
              </ul>

              <p className="text-[#5D5348]/80 text-center mb-6">
                El sistema está diseñado para ayudar al organismo a recuperar equilibrio 
                de forma progresiva y sostenible.
              </p>

              <p className="text-sm text-[#8B7355] text-center font-medium">
                Desarrollado por The Lamb Centro Naturista.
              </p>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-[#F5EDE6]/30">
        <div className="section-container">
          <AnimatedSection className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-serif text-[#8B7355] mb-4">
              Preguntas frecuentes
            </h2>
          </AnimatedSection>

          <div className="max-w-3xl mx-auto space-y-4">
            {[
              {
                q: "¿Necesito seguir una dieta estricta?",
                a: "No. El sistema propone ajustes progresivos que puedes adaptar a tu realidad. El objetivo es ayudar al cuerpo a encontrar equilibrio, no imponer reglas rígidas."
              },
              {
                q: "¿Cuánto dura el proceso?",
                a: "Cada persona tiene su propio ritmo. Muchas personas completan el proceso inicial en aproximadamente 8 a 12 semanas, pero puedes avanzar a tu propio tiempo."
              },
              {
                q: "¿Necesito experiencia previa con medicina natural?",
                a: "No. El sistema está diseñado para acompañarte paso a paso, incluso si es la primera vez que exploras este tipo de enfoque."
              }
            ].map((faq, i) => (
              <AnimatedSection key={i}>
                <details className="group bg-white rounded-xl shadow-sm">
                  <summary className="flex items-center justify-between p-6 cursor-pointer list-none">
                    <h3 className="text-lg font-medium text-[#8B7355] pr-4">{faq.q}</h3>
                    <ChevronDown className="w-5 h-5 text-[#C4785A] flex-shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="px-6 pb-6 pt-0">
                    <p className="text-[#5D5348]/80 leading-relaxed">{faq.a}</p>
                  </div>
                </details>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Programs Section */}
      <section className="py-20 bg-white">
        <div className="section-container">
          <AnimatedSection className="text-center mb-16">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#C4785A]/10 text-[#C4785A] text-sm font-medium mb-4">
              Programa completo de regulación
            </span>
            <h2 className="text-3xl md:text-4xl font-serif text-[#8B7355] mb-6">
              Elige el nivel de acompañamiento
            </h2>
            <p className="text-[#5D5348]/80 max-w-2xl mx-auto">
              Tres opciones diseñadas para diferentes necesidades y niveles de apoyo.
            </p>
          </AnimatedSection>

          <div className="grid md:grid-cols-3 gap-8">
            {programs.map((program, i) => (
              <AnimatedSection key={i}>
                <div className={`card h-full flex flex-col bg-[#F5EDE6]/30 ${program.featured ? 'ring-2 ring-[#C4785A] relative' : ''}`}>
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
                  <div className="mb-2 text-sm font-medium text-[#8B7355]">Incluye:</div>
                  <ul className="space-y-3 mb-6 flex-1">
                    {program.features.map((feature, j) => (
                      <li key={j} className="flex items-start gap-2 text-sm text-[#5D5348]/80">
                        <CheckCircle className="w-4 h-4 text-[#8B9A7D] flex-shrink-0 mt-0.5" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Link 
                    href="/registro" 
                    className={program.featured ? 'btn-primary w-full text-center' : 'btn-outline w-full text-center'}
                  >
                    Seleccionar
                  </Link>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-[#8B7355] to-[#6B5A45]">
        <div className="section-container">
          <AnimatedSection className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-serif text-white mb-6">
              Tu cuerpo ya sabe cómo equilibrarse
            </h2>
            <p className="text-white/80 mb-4 text-lg leading-relaxed">
              A veces solo necesita el entorno adecuado y un proceso que lo acompañe.
            </p>
            <p className="text-white/70 mb-8 text-base">
              EquilibraNatura está diseñado para ayudarte a reconectar con ese equilibrio, paso a paso.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/evaluacion" className="inline-flex items-center gap-2 bg-white text-[#8B7355] px-8 py-4 rounded-lg font-medium hover:bg-[#FDF8F4] transition-colors">
                Hacer evaluación gratuita
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/registro" className="inline-flex items-center gap-2 bg-transparent border-2 border-white/50 text-white px-8 py-4 rounded-lg font-medium hover:bg-white/10 transition-colors">
                Comenzar mi proceso
              </Link>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Disclaimer */}
      <section className="py-12 bg-[#FDF8F4]">
        <div className="section-container">
          <p className="text-center text-sm text-[#5D5348]/60 max-w-3xl mx-auto">
            <strong>Importante:</strong> Este programa no sustituye la atención médica profesional.
            Está diseñado como un acompañamiento complementario para el bienestar general.
          </p>
        </div>
      </section>
    </>
  );
}
