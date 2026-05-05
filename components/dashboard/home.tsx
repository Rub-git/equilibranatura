"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, FileText, MessageCircle, ChevronRight, AlertCircle, History, Heart, Leaf, Sun, Moon, Sparkles, Apple, Activity, Download, Users, User, Settings, Clock, Bell, Crown } from "lucide-react";
import Link from "next/link";
import { Loading } from "@/components/ui/loading";
import { DailyCheckIn } from "@/components/dashboard/daily-checkin";
import { PhaseJourney } from "@/components/dashboard/phase-journey";
import { PhaseSuggestions } from "@/components/dashboard/phase-suggestions";
import { PROGRAM_NAMES, PHASE_NAMES, PHASE_SUBTITLES } from "@/lib/types";
import { getPhaseById, getPhaseContextMessage, getProgramFeatures } from "@/lib/system-config";
import { CapacityLevel } from "@/lib/checkin-logic";

// Mensajes de continuidad según el estado
const CONTINUITY_MESSAGES = {
  BAJA: [
    "Sigues aquí, y eso ya es valioso.",
    "Tu cuerpo sabe regularse. Hoy solo necesita un ritmo más suave.",
    "El proceso continúa, incluso en los días difíciles.",
    "No hay que hacer más de lo que puedes. Esto es suficiente.",
    "Estar presente es todo lo que se necesita hoy."
  ],
  MEDIA: [
    "Sigues en tu proceso, con calma y a tu ritmo.",
    "Tu cuerpo está encontrando su equilibrio.",
    "Cada día es diferente, y eso está bien.",
    "El camino sigue, sin prisa pero sin pausa.",
    "Estás exactamente donde necesitas estar."
  ],
  BUENA: [
    "Tu cuerpo está fluyendo hoy. Disfrútalo.",
    "Qué bonito cuando la energía acompaña.",
    "Aprovecha este impulso con gentileza.",
    "Los días buenos también son parte del proceso.",
    "Hoy hay espacio para más. Sin obligación."
  ],
  DEFAULT: [
    "Bienvenido/a a tu espacio de regulación.",
    "Este es tu lugar para pausar y escucharte.",
    "El proceso te acompaña día a día.",
    "Estás dentro del programa. Sigues avanzando."
  ]
};

// Iconos por fase
const PHASE_ICONS: { [key: string]: any } = {
  RESET: Leaf,
  NUTRIR: Apple,
  ACTIVAR: Activity,
  SOSTENER: Heart
};

// Colores por fase
const PHASE_COLORS: { [key: string]: { bg: string; text: string } } = {
  RESET: { bg: 'bg-emerald-100', text: 'text-emerald-700' },
  NUTRIR: { bg: 'bg-amber-100', text: 'text-amber-700' },
  ACTIVAR: { bg: 'bg-sky-100', text: 'text-sky-700' },
  SOSTENER: { bg: 'bg-purple-100', text: 'text-purple-700' }
};

export function DashboardHome() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [todayCheckIn, setTodayCheckIn] = useState<any>(null);
  const [checkInLoading, setCheckInLoading] = useState(true);
  const [continuityMessage, setContinuityMessage] = useState<string>("");

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch("/api/user");
        if (res.ok) {
          const data = await res.json();
          setUser(data);
          
          // Redirect if not completed setup
          if (!data?.programType) {
            router.replace("/seleccionar-programa");
            return;
          }
          if (!data?.hasCompletedForm) {
            router.replace("/formulario-salud");
            return;
          }
          if (!data?.hasPaid) {
            router.replace("/pago");
            return;
          }
        }
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchUser();
  }, [router]);

  // Cargar check-in de hoy
  useEffect(() => {
    const fetchTodayCheckIn = async () => {
      try {
        const res = await fetch("/api/user/checkin");
        if (res.ok) {
          const data = await res.json();
          setTodayCheckIn(data.checkIn);
          
          // Generar mensaje de continuidad basado en el check-in
          if (data.checkIn?.capacityLevel) {
            const messages = CONTINUITY_MESSAGES[data.checkIn.capacityLevel as keyof typeof CONTINUITY_MESSAGES] || CONTINUITY_MESSAGES.DEFAULT;
            setContinuityMessage(messages[Math.floor(Math.random() * messages.length)]);
          } else {
            const messages = CONTINUITY_MESSAGES.DEFAULT;
            setContinuityMessage(messages[Math.floor(Math.random() * messages.length)]);
          }
        }
      } catch (err) {
        console.error(err);
        const messages = CONTINUITY_MESSAGES.DEFAULT;
        setContinuityMessage(messages[Math.floor(Math.random() * messages.length)]);
      }
      setCheckInLoading(false);
    };
    fetchTodayCheckIn();
  }, []);

  if (loading) {
    return <Loading message="Preparando tu espacio..." />;
  }

  if (!user) {
    return null;
  }

  const programName = user?.programType ? PROGRAM_NAMES[user.programType as keyof typeof PROGRAM_NAMES] : '';
  const pendingPayments = (user?.payments ?? []).filter((p: any) => p?.status === 'PENDING');
  const firstName = user?.name?.split(' ')?.[0] || '';
  const currentPhase = user?.currentPhase || 'RESET';
  const phaseData = getPhaseById(currentPhase);
  const phaseColors = PHASE_COLORS[currentPhase] || { bg: 'bg-gray-100', text: 'text-gray-700' };
  const PhaseIcon = PHASE_ICONS[currentPhase] || Leaf;
  const capacityLevel = (todayCheckIn?.capacityLevel || 'MEDIA') as CapacityLevel;

  // Colores según capacidad del día
  const getCapacityStyle = () => {
    if (!todayCheckIn?.capacityLevel) return { bg: 'from-[#F5EDE6] to-[#EDE4DA]', text: 'text-[#8B7355]', icon: Heart };
    switch (todayCheckIn.capacityLevel) {
      case 'BAJA': return { bg: 'from-amber-50 to-orange-50', text: 'text-amber-800', icon: Moon };
      case 'MEDIA': return { bg: 'from-sky-50 to-blue-50', text: 'text-sky-800', icon: Sun };
      case 'BUENA': return { bg: 'from-emerald-50 to-teal-50', text: 'text-emerald-800', icon: Sparkles };
      default: return { bg: 'from-[#F5EDE6] to-[#EDE4DA]', text: 'text-[#8B7355]', icon: Heart };
    }
  };

  const capacityStyle = getCapacityStyle();
  const CapacityIcon = capacityStyle.icon;

  return (
    <div className="space-y-8">
      {/* Mensaje contextual del día - PROTAGONISTA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`card bg-gradient-to-br ${capacityStyle.bg} border-0`}
      >
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-full bg-white/60 flex items-center justify-center flex-shrink-0`}>
            <CapacityIcon className={`w-6 h-6 ${capacityStyle.text}`} />
          </div>
          <div className="flex-1">
            <h1 className="text-xl md:text-2xl font-serif text-[#5D5348] mb-2">
              {firstName ? `Hola, ${firstName}` : 'Bienvenido/a'}
            </h1>
            <p className={`text-lg ${capacityStyle.text} font-medium leading-relaxed`}>
              {todayCheckIn?.regulatorMessage || continuityMessage}
            </p>
            {todayCheckIn?.suggestion && (
              <p className="text-sm text-[#5D5348]/70 mt-3 italic">
                💡 {todayCheckIn.suggestion}
              </p>
            )}
          </div>
        </div>
      </motion.div>

      {/* Daily Check-in (si no lo ha hecho) */}
      {!checkInLoading && !todayCheckIn && (
        <DailyCheckIn 
          existingCheckIn={null}
          onComplete={() => {
            // Recargar para mostrar el mensaje
            window.location.reload();
          }}
        />
      )}

      {/* Sugerencias de fase y adaptación RESET */}
      <PhaseSuggestions />

      {/* Fase actual - Sin rigidez, sin barras de progreso */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card bg-white/80"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full ${phaseColors.bg} flex items-center justify-center`}>
              <PhaseIcon className={`w-5 h-5 ${phaseColors.text}`} />
            </div>
            <div>
              <h2 className="text-lg font-serif text-[#8B7355]">Tu momento actual</h2>
              <p className="text-xs text-[#5D5348]/60">{programName}</p>
            </div>
          </div>
          <Link 
            href="/dashboard/mi-regulacion" 
            className="text-xs text-[#C4785A] hover:underline flex items-center gap-1"
          >
            Ver fases <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
        
        {/* Fase compacta con recomendaciones según capacidad */}
        <PhaseJourney 
          currentPhase={currentPhase} 
          capacityLevel={capacityLevel}
          compact={true}
          programType={user?.programType || 'GRUPAL'}
        />
      </motion.div>

      {/* Sección de beneficios del plan - Especialmente visible para GRUPAL */}
      {user?.programType === 'GRUPAL' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="card bg-gradient-to-br from-[#F5EDE6] to-[#EDE4DA] border-[#D4A574]/20"
        >
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-[#C4785A]" />
            <h3 className="text-sm font-medium text-[#8B7355]">Tu espacio de acompañamiento grupal incluye:</h3>
          </div>
          
          <div className="grid md:grid-cols-3 gap-4">
            <Link 
              href="/dashboard/recursos" 
              className="flex items-start gap-3 p-3 rounded-lg bg-white/60 hover:bg-white transition-colors group"
            >
              <div className="w-10 h-10 rounded-full bg-[#D4A574]/20 flex items-center justify-center flex-shrink-0 group-hover:bg-[#D4A574]/30">
                <Download className="w-5 h-5 text-[#C4785A]" />
              </div>
              <div>
                <h4 className="text-sm font-medium text-[#8B7355]">Recursos descargables</h4>
                <p className="text-xs text-[#5D5348]/60">Guías, recetas y material de apoyo para tu fase</p>
              </div>
            </Link>
            
            <div className="flex items-start gap-3 p-3 rounded-lg bg-white/60">
              <div className="w-10 h-10 rounded-full bg-[#D4A574]/20 flex items-center justify-center flex-shrink-0">
                <Users className="w-5 h-5 text-[#C4785A]" />
              </div>
              <div>
                <h4 className="text-sm font-medium text-[#8B7355]">Sesiones grupales</h4>
                <p className="text-xs text-[#5D5348]/60">Encuentros semanales con el grupo y facilitador</p>
              </div>
            </div>
            
            <Link 
              href="/dashboard/mensajes" 
              className="flex items-start gap-3 p-3 rounded-lg bg-white/60 hover:bg-white transition-colors group"
            >
              <div className="w-10 h-10 rounded-full bg-[#D4A574]/20 flex items-center justify-center flex-shrink-0 group-hover:bg-[#D4A574]/30">
                <MessageCircle className="w-5 h-5 text-[#C4785A]" />
              </div>
              <div>
                <h4 className="text-sm font-medium text-[#8B7355]">Comunidad de apoyo</h4>
                <p className="text-xs text-[#5D5348]/60">Espacio compartido con quienes transitan el proceso</p>
              </div>
            </Link>
          </div>
          
          <p className="text-xs text-[#5D5348]/60 mt-4 text-center italic">
            El valor de tu plan está en el sistema de regulación + el poder del grupo + recursos de calidad.
          </p>
        </motion.div>
      )}

      {/* Sección de beneficios del plan INDIVIDUAL */}
      {user?.programType === 'INDIVIDUAL' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="card bg-gradient-to-br from-sky-50 to-blue-50 border-sky-200/50"
        >
          <div className="flex items-center gap-2 mb-4">
            <User className="w-5 h-5 text-sky-600" />
            <h3 className="text-sm font-medium text-sky-800">Tu espacio de acompañamiento individual incluye:</h3>
          </div>
          
          <div className="grid md:grid-cols-3 gap-4">
            {/* Sesiones quincenales */}
            <div className="flex items-start gap-3 p-3 rounded-lg bg-white/70">
              <div className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center flex-shrink-0">
                <User className="w-5 h-5 text-sky-600" />
              </div>
              <div>
                <h4 className="text-sm font-medium text-sky-800">Sesiones quincenales 1:1</h4>
                <p className="text-xs text-sky-700/70">2 sesiones al mes (45-60 min)</p>
                <p className="text-xs text-sky-600/60 mt-1">Tu facilitador revisa tu check-in y diario antes de cada sesión</p>
              </div>
            </div>
            
            {/* Plan personalizado */}
            <div className="flex items-start gap-3 p-3 rounded-lg bg-white/70">
              <div className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center flex-shrink-0">
                <Settings className="w-5 h-5 text-sky-600" />
              </div>
              <div>
                <h4 className="text-sm font-medium text-sky-800">Plan personalizado</h4>
                <p className="text-xs text-sky-700/70">Ajustes del sistema adaptados a tu proceso</p>
                <p className="text-xs text-sky-600/60 mt-1">Recomendaciones basadas en tus patrones</p>
              </div>
            </div>
            
            {/* Soporte prioritario */}
            <Link 
              href="/dashboard/mensajes" 
              className="flex items-start gap-3 p-3 rounded-lg bg-white/70 hover:bg-white transition-colors group"
            >
              <div className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center flex-shrink-0 group-hover:bg-sky-200">
                <Clock className="w-5 h-5 text-sky-600" />
              </div>
              <div>
                <h4 className="text-sm font-medium text-sky-800">Soporte prioritario</h4>
                <p className="text-xs text-sky-700/70">Respuesta en 24-48h hábiles</p>
                <p className="text-xs text-sky-600/60 mt-1">Consultas puntuales entre sesiones</p>
              </div>
            </Link>
          </div>
          
          <div className="mt-4 pt-3 border-t border-sky-200/50">
            <p className="text-xs text-sky-700/80 text-center">
              Tu facilitador revisa tu progreso para personalizar cada sesión. El acompañamiento es quincenal, 
              con soporte prioritario para consultas puntuales.
            </p>
          </div>
        </motion.div>
      )}

      {/* Sección de beneficios del plan PREMIUM */}
      {user?.programType === 'PREMIUM' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="card bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200/50"
        >
          <div className="flex items-center gap-2 mb-4">
            <Crown className="w-5 h-5 text-amber-600" />
            <h3 className="text-sm font-medium text-amber-800">Tu espacio de acompañamiento premium incluye:</h3>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Sesiones semanales */}
            <div className="flex items-start gap-3 p-3 rounded-lg bg-white/70">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                <User className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h4 className="text-sm font-medium text-amber-800">Sesiones semanales 1:1</h4>
                <p className="text-xs text-amber-700/70">4 sesiones al mes (45-60 min)</p>
                <p className="text-xs text-amber-600/60 mt-1">Lectura activa de tu check-in y diario</p>
              </div>
            </div>
            
            {/* Canal directo */}
            <Link 
              href="/dashboard/mensajes" 
              className="flex items-start gap-3 p-3 rounded-lg bg-white/70 hover:bg-white transition-colors group"
            >
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0 group-hover:bg-amber-200">
                <MessageCircle className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h4 className="text-sm font-medium text-amber-800">Canal directo</h4>
                <p className="text-xs text-amber-700/70">Respuesta en 12-24h hábiles</p>
                <p className="text-xs text-amber-600/60 mt-1">Mensajería para consultas y ajustes</p>
              </div>
            </Link>
            
            {/* Acompañamiento activo */}
            <div className="flex items-start gap-3 p-3 rounded-lg bg-white/70">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                <Bell className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h4 className="text-sm font-medium text-amber-800">Acompañamiento activo</h4>
                <p className="text-xs text-amber-700/70">Sistema de alertas suaves</p>
                <p className="text-xs text-amber-600/60 mt-1">Tu facilitador puede contactarte proactivamente</p>
              </div>
            </div>
            
            {/* Ajustes continuos */}
            <div className="flex items-start gap-3 p-3 rounded-lg bg-white/70">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                <Settings className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h4 className="text-sm font-medium text-amber-800">Ajustes continuos</h4>
                <p className="text-xs text-amber-700/70">Plan adaptado a tu evolución</p>
                <p className="text-xs text-amber-600/60 mt-1">Notas y recomendaciones personalizadas</p>
              </div>
            </div>
          </div>
          
          <div className="mt-4 pt-3 border-t border-amber-200/50 space-y-2">
            <p className="text-xs text-amber-700/80 text-center">
              Acompañamiento cercano con lectura activa de tu proceso. Tu facilitador puede contactarte 
              proactivamente cuando detecta señales que merecen atención.
            </p>
            <p className="text-xs text-amber-600/60 text-center italic">
              El canal directo tiene tiempos definidos (12-24h hábiles). El objetivo es que desarrolles 
              tu propia capacidad de regulación.
            </p>
          </div>
        </motion.div>
      )}

      {/* Alerta de pagos pendientes - Más sutil */}
      <AnimatePresence>
        {pendingPayments?.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="card bg-amber-50/50 border border-amber-100"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-amber-800">
                  Tienes {pendingPayments.length} cuota(s) pendiente(s).
                </p>
                <Link
                  href="/dashboard/pagos"
                  className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 hover:text-amber-800 mt-1"
                >
                  Ver pagos <ChevronRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Accesos - Lenguaje de acompañamiento */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h3 className="text-sm font-medium text-[#5D5348]/60 mb-4">Tu espacio de acompañamiento</h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { href: "/dashboard/mi-regulacion", icon: History, label: "Mi Regulación", desc: "Tu historial de bienestar" },
            { href: "/dashboard/recursos", icon: FileText, label: "Recursos", desc: "Material para tu momento" },
            { href: "/dashboard/diario", icon: Calendar, label: "Diario", desc: "Espacio para escucharte" },
            { href: "/dashboard/mensajes", icon: MessageCircle, label: "Mensajes", desc: "Estamos contigo" },
          ].map((item, i) => (
            <motion.div
              key={item.href}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 + i * 0.05 }}
            >
              <Link 
                href={item.href} 
                className="block p-4 rounded-xl bg-white/60 hover:bg-white hover:shadow-md transition-all duration-200 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#D4A574]/10 flex items-center justify-center group-hover:bg-[#D4A574]/20 transition-colors">
                    <item.icon className="w-5 h-5 text-[#C4785A]" />
                  </div>
                  <div>
                    <h4 className="font-medium text-[#8B7355] text-sm">{item.label}</h4>
                    <p className="text-xs text-[#5D5348]/60">{item.desc}</p>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Mensaje final de cierre gentil */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-center py-6"
      >
        <p className="text-sm text-[#5D5348]/40 italic">
          "El proceso te cuida mientras tú te cuidas."
        </p>
      </motion.div>
    </div>
  );
}
