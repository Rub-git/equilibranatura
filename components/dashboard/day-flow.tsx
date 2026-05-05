'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, 
  ArrowLeft, 
  Play, 
  Star,
  Sparkles,
  Heart,
  Sun,
  Battery,
  BatteryLow,
  BatteryMedium,
  BatteryFull,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  getWelcomeMessageShort,
  getCoreTherapiesForPhase,
  getTherapiesForPhase,
  TherapyLibraryItem
} from '@/lib/system-config';

// ============================================================================
// TIPOS
// ============================================================================

type DayStep = 'apertura' | 'energia' | 'propuesta' | 'terapia' | 'cierre';
type EnergyLevel = 'baja' | 'media' | 'alta' | null;
type PhaseId = 'RESET' | 'NUTRIR' | 'ACTIVAR' | 'SOSTENER';

// Mapeo de energía a capacidad del sistema
const ENERGY_TO_CAPACITY: Record<NonNullable<EnergyLevel>, 'BAJA' | 'MEDIA' | 'BUENA'> = {
  baja: 'BAJA',
  media: 'MEDIA',
  alta: 'BUENA'
};

// ============================================================================
// MENSAJES DEL FLUJO
// ============================================================================

const FLOW_MESSAGES = {
  cierre: {
    title: 'Eso es todo por hoy.',
    paragraphs: [
      'No necesitas hacer más.',
      'Si hiciste algo, bien. Si no, también.',
      'Mañana será otro día, sin deudas ni pendientes.',
      'Tu cuerpo sabe regular. Tú solo acompañas.'
    ]
  },
  videoPlaceholder: 'El video estará disponible próximamente.',
  propuesta: {
    intro: 'Hoy te proponemos:',
    opcional: 'Si te apetece, también puedes explorar:',
    nada: 'Si hoy no te apetece ninguna, está bien. Eso también es parte del proceso.'
  },
  energia: {
    title: '¿Cómo sientes tu energía hoy?',
    subtitle: 'Esto es solo para adaptar las propuestas. No es una evaluación.',
    skip: 'Prefiero no elegir',
    skipNote: 'Si no eliges, verás las propuestas por defecto. Está bien.'
  }
};

// Opciones de energía (sin juicio)
const ENERGY_OPTIONS = [
  {
    value: 'baja' as const,
    label: 'Baja',
    description: 'Necesito ir despacio',
    icon: BatteryLow,
    color: 'bg-amber-100 text-amber-600 border-amber-200'
  },
  {
    value: 'media' as const,
    label: 'Media',
    description: 'Estoy en un punto intermedio',
    icon: BatteryMedium,
    color: 'bg-sky-100 text-sky-600 border-sky-200'
  },
  {
    value: 'alta' as const,
    label: 'Alta',
    description: 'Me siento con más capacidad',
    icon: BatteryFull,
    color: 'bg-emerald-100 text-emerald-600 border-emerald-200'
  }
];

// ============================================================================
// COMPONENTE: PANTALLA DE APERTURA
// ============================================================================

function AperturaScreen({ onContinue }: { onContinue: () => void }) {
  const welcomeMessage = getWelcomeMessageShort();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex flex-col items-center justify-center min-h-[60vh] px-4"
    >
      <div className="max-w-xl text-center space-y-8">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-100 text-amber-600 mb-4"
        >
          <Sun className="w-8 h-8" />
        </motion.div>

        <h1 className="text-2xl md:text-3xl font-light text-stone-800">
          {welcomeMessage.title}
        </h1>

        <div className="space-y-6">
          {welcomeMessage.paragraphs.map((paragraph, index) => (
            <motion.p
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.15 }}
              className="text-stone-600 text-lg leading-relaxed"
            >
              {paragraph}
            </motion.p>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="pt-8"
        >
          <Button
            onClick={onContinue}
            variant="outline"
            className="group px-8 py-3 text-stone-600 border-stone-300 hover:bg-stone-50 hover:border-stone-400"
          >
            Continuar
            <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </motion.div>
      </div>
    </motion.div>
  );
}

// ============================================================================
// COMPONENTE: PANTALLA DE ENERGÍA (opcional)
// ============================================================================

interface EnergiaScreenProps {
  onSelect: (energy: EnergyLevel) => void;
  onSkip: () => void;
  onBack: () => void;
  selectedEnergy: EnergyLevel;
}

function EnergiaScreen({ onSelect, onSkip, onBack, selectedEnergy }: EnergiaScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-xl mx-auto px-4 py-8"
    >
      <div className="space-y-8">
        {/* Encabezado */}
        <div className="text-center space-y-3">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-stone-100 text-stone-500 mb-2"
          >
            <Battery className="w-7 h-7" />
          </motion.div>
          <h2 className="text-xl md:text-2xl font-light text-stone-800">
            {FLOW_MESSAGES.energia.title}
          </h2>
          <p className="text-stone-500 text-sm">
            {FLOW_MESSAGES.energia.subtitle}
          </p>
        </div>

        {/* Opciones de energía */}
        <div className="space-y-3">
          {ENERGY_OPTIONS.map((option, index) => {
            const Icon = option.icon;
            const isSelected = selectedEnergy === option.value;
            
            return (
              <motion.div
                key={option.value}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + index * 0.1 }}
              >
                <Card
                  className={`p-4 cursor-pointer transition-all ${
                    isSelected
                      ? `ring-2 ring-offset-2 ${option.color}`
                      : 'hover:bg-stone-50 border-stone-200'
                  }`}
                  onClick={() => onSelect(option.value)}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      isSelected ? option.color : 'bg-stone-100'
                    }`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-medium text-stone-800">{option.label}</h3>
                      <p className="text-sm text-stone-500">{option.description}</p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Opción de saltar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center space-y-2"
        >
          <button
            onClick={onSkip}
            className="text-stone-400 text-sm hover:text-stone-600 underline underline-offset-2"
          >
            {FLOW_MESSAGES.energia.skip}
          </button>
          <p className="text-stone-400 text-xs">
            {FLOW_MESSAGES.energia.skipNote}
          </p>
        </motion.div>

        {/* Navegación */}
        <div className="flex justify-between pt-4">
          <Button
            onClick={onBack}
            variant="ghost"
            className="text-stone-500"
          >
            <ArrowLeft className="mr-2 w-4 h-4" />
            Volver
          </Button>
          <Button
            onClick={() => {
              if (selectedEnergy) {
                onSelect(selectedEnergy);
              } else {
                onSkip();
              }
            }}
            variant="outline"
            className="group px-6 text-stone-600 border-stone-300 hover:bg-stone-50"
          >
            Continuar
            <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

// ============================================================================
// COMPONENTE: PANTALLA DE PROPUESTA
// ============================================================================

interface PropuestaScreenProps {
  therapies: ReturnType<typeof getCoreTherapiesForPhase>;
  onSelectPrincipal: (therapy: ReturnType<typeof getCoreTherapiesForPhase>[0]) => void;
  onSelectSecundaria: (therapy: ReturnType<typeof getCoreTherapiesForPhase>[0] | null) => void;
  onContinue: () => void;
  onBack: () => void;
  selectedPrincipal: ReturnType<typeof getCoreTherapiesForPhase>[0] | null;
  selectedSecundaria: ReturnType<typeof getCoreTherapiesForPhase>[0] | null;
}

function PropuestaScreen({
  therapies,
  onSelectPrincipal,
  onSelectSecundaria,
  onContinue,
  onBack,
  selectedPrincipal,
  selectedSecundaria
}: PropuestaScreenProps) {
  const principal = therapies[0];
  const secundarias = therapies.slice(1, 3);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-2xl mx-auto px-4 py-8"
    >
      <div className="space-y-8">
        {/* Introducción */}
        <div className="text-center space-y-2">
          <p className="text-stone-500 text-sm">{FLOW_MESSAGES.propuesta.intro}</p>
        </div>

        {/* Terapia principal */}
        {principal && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Card
              className={`p-6 cursor-pointer transition-all ${
                selectedPrincipal?.id === principal.id
                  ? 'ring-2 ring-amber-400 bg-amber-50/50'
                  : 'hover:bg-stone-50 border-stone-200'
              }`}
              onClick={() => onSelectPrincipal(principal)}
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                  <Star className="w-6 h-6 text-amber-600" />
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-medium text-stone-800">{principal.name}</h3>
                    {principal.hasVideo && (
                      <span className="inline-flex items-center gap-1 text-xs text-stone-500 bg-stone-100 px-2 py-0.5 rounded-full">
                        <Play className="w-3 h-3" /> Video
                      </span>
                    )}
                  </div>
                  <p className="text-stone-600 text-sm leading-relaxed">
                    {principal.card.whatIs}
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Terapias secundarias (opcionales) */}
        {secundarias.length > 0 && (
          <div className="space-y-4">
            <p className="text-stone-500 text-sm text-center">
              {FLOW_MESSAGES.propuesta.opcional}
            </p>
            <div className="grid gap-3">
              {secundarias.map((therapy, index) => (
                <motion.div
                  key={therapy.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                >
                  <Card
                    className={`p-4 cursor-pointer transition-all ${
                      selectedSecundaria?.id === therapy.id
                        ? 'ring-2 ring-stone-400 bg-stone-50'
                        : 'hover:bg-stone-50 border-stone-200'
                    }`}
                    onClick={() => 
                      onSelectSecundaria(
                        selectedSecundaria?.id === therapy.id ? null : therapy
                      )
                    }
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center">
                        <Sparkles className="w-4 h-4 text-stone-500" />
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-stone-700">{therapy.name}</h4>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Mensaje de que está bien no hacer nada */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-center text-stone-400 text-sm italic"
        >
          {FLOW_MESSAGES.propuesta.nada}
        </motion.p>

        {/* Navegación */}
        <div className="flex justify-between pt-4">
          <Button
            onClick={onBack}
            variant="ghost"
            className="text-stone-500"
          >
            <ArrowLeft className="mr-2 w-4 h-4" />
            Volver
          </Button>
          <Button
            onClick={onContinue}
            variant="outline"
            disabled={!selectedPrincipal}
            className="group px-6 text-stone-600 border-stone-300 hover:bg-stone-50 disabled:opacity-50"
          >
            Ver terapia
            <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

// ============================================================================
// COMPONENTE: PANTALLA DE TERAPIA
// ============================================================================

interface TerapiaScreenProps {
  therapy: ReturnType<typeof getCoreTherapiesForPhase>[0];
  onContinue: () => void;
  onBack: () => void;
}

function TerapiaScreen({ therapy, onContinue, onBack }: TerapiaScreenProps) {
  const [videoWatched, setVideoWatched] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-2xl mx-auto px-4 py-8"
    >
      <div className="space-y-8">
        {/* Encabezado */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-amber-100 text-amber-600">
            <Star className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-light text-stone-800">{therapy.name}</h2>
        </div>

        {/* Ficha de la terapia */}
        <Card className="p-6 space-y-6 bg-stone-50/50 border-stone-200">
          {/* Qué es */}
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-stone-500 uppercase tracking-wide">Qué es</h3>
            <p className="text-stone-700 leading-relaxed">{therapy.card.whatIs}</p>
          </div>

          {/* Para qué sirve */}
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-stone-500 uppercase tracking-wide">Para qué sirve</h3>
            <ul className="space-y-1">
              {therapy.card.benefits.map((benefit, index) => (
                <li key={index} className="text-stone-700 flex items-start gap-2">
                  <span className="text-amber-500 mt-1">•</span>
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Cómo practicarla */}
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-stone-500 uppercase tracking-wide">Cómo practicarla</h3>
            <p className="text-stone-700 leading-relaxed">{therapy.card.howToStart}</p>
          </div>

          {/* Cuándo no usarla */}
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-stone-500 uppercase tracking-wide">Cuándo no usarla</h3>
            <p className="text-stone-600 text-sm leading-relaxed">{therapy.card.whenAvoid}</p>
          </div>
        </Card>

        {/* Botón de video */}
        {therapy.hasVideo && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-center"
          >
            <Button
              onClick={() => setVideoWatched(true)}
              variant="outline"
              className="group px-6 py-3 border-amber-300 text-amber-700 hover:bg-amber-50"
            >
              <Play className="mr-2 w-5 h-5" />
              Ver video
            </Button>
            {videoWatched && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-3 text-stone-400 text-sm"
              >
                {FLOW_MESSAGES.videoPlaceholder}
              </motion.p>
            )}
          </motion.div>
        )}

        {/* Mensaje regulador final */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-center"
        >
          <p className="text-amber-800 italic">
            "{therapy.card.regulatorMessage}"
          </p>
        </motion.div>

        {/* Navegación */}
        <div className="flex justify-between pt-4">
          <Button
            onClick={onBack}
            variant="ghost"
            className="text-stone-500"
          >
            <ArrowLeft className="mr-2 w-4 h-4" />
            Volver
          </Button>
          <Button
            onClick={onContinue}
            variant="outline"
            className="group px-6 text-stone-600 border-stone-300 hover:bg-stone-50"
          >
            Continuar
            <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

// ============================================================================
// COMPONENTE: PANTALLA DE CIERRE
// ============================================================================

function CierreScreen({ onFinish }: { onFinish: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex flex-col items-center justify-center min-h-[60vh] px-4"
    >
      <div className="max-w-xl text-center space-y-8">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mb-4"
        >
          <Heart className="w-8 h-8" />
        </motion.div>

        <h1 className="text-2xl md:text-3xl font-light text-stone-800">
          {FLOW_MESSAGES.cierre.title}
        </h1>

        <div className="space-y-4">
          {FLOW_MESSAGES.cierre.paragraphs.map((paragraph, index) => (
            <motion.p
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.15 }}
              className="text-stone-600 text-lg leading-relaxed"
            >
              {paragraph}
            </motion.p>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="pt-8"
        >
          <Button
            onClick={onFinish}
            variant="outline"
            className="px-8 py-3 text-stone-600 border-stone-300 hover:bg-stone-50"
          >
            Volver al inicio
          </Button>
        </motion.div>
      </div>
    </motion.div>
  );
}

// ============================================================================
// LÓGICA DE SELECCIÓN DE TERAPIAS
// ============================================================================

function selectTherapiesForDay(
  phase: PhaseId,
  energy: EnergyLevel
): { principal: TherapyLibraryItem | null; secundarias: TherapyLibraryItem[] } {
  // Determinar capacidad según energía (o usar MEDIA por defecto)
  const capacity = energy ? ENERGY_TO_CAPACITY[energy] : 'MEDIA';
  
  // Obtener terapias núcleo primero (siempre priorizadas)
  const coreTherapies = getCoreTherapiesForPhase(phase, capacity);
  
  // Obtener terapias de apoyo adicionales
  const supportTherapies = getTherapiesForPhase(phase, capacity, 4);
  
  // Filtrar las de apoyo para no duplicar núcleo
  const coreIds = new Set(coreTherapies.map(t => t.id));
  const filteredSupport = supportTherapies.filter(t => !coreIds.has(t.id));
  
  // Selección simple según energía:
  // - Baja: terapia más suave como principal
  // - Media: primera terapia núcleo disponible
  // - Alta: puede incluir terapias de movimiento
  
  let orderedCore = [...coreTherapies];
  
  if (energy === 'baja') {
    // Priorizar respiración y grounding (las más suaves)
    orderedCore.sort((a, b) => {
      const softFirst = ['th-respiracion', 'th-grounding', 'th-bano-sol'];
      const aIndex = softFirst.indexOf(a.id);
      const bIndex = softFirst.indexOf(b.id);
      if (aIndex === -1 && bIndex === -1) return 0;
      if (aIndex === -1) return 1;
      if (bIndex === -1) return -1;
      return aIndex - bIndex;
    });
  } else if (energy === 'alta') {
    // Priorizar movimiento y caminata
    orderedCore.sort((a, b) => {
      const activeFirst = ['th-caminata', 'th-ejercicio'];
      const aIndex = activeFirst.indexOf(a.id);
      const bIndex = activeFirst.indexOf(b.id);
      if (aIndex === -1 && bIndex === -1) return 0;
      if (aIndex === -1) return 1;
      if (bIndex === -1) return -1;
      return aIndex - bIndex;
    });
  }
  
  // Principal: primera terapia ordenada
  const principal = orderedCore[0] || null;
  
  // Secundarias: las siguientes (máx 2)
  const secundarias = orderedCore.slice(1, 3);
  
  return { principal, secundarias };
}

// ============================================================================
// COMPONENTE PRINCIPAL: DAY FLOW
// ============================================================================

export default function DayFlow() {
  const [currentStep, setCurrentStep] = useState<DayStep>('apertura');
  const [selectedEnergy, setSelectedEnergy] = useState<EnergyLevel>(null);
  const [userPhase, setUserPhase] = useState<PhaseId>('RESET');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPrincipal, setSelectedPrincipal] = useState<TherapyLibraryItem | null>(null);
  const [selectedSecundaria, setSelectedSecundaria] = useState<TherapyLibraryItem | null>(null);

  // Obtener fase del usuario al cargar
  useEffect(() => {
    const fetchUserPhase = async () => {
      try {
        const response = await fetch('/api/user');
        if (response.ok) {
          const data = await response.json();
          // Usar la fase del usuario o RESET por defecto
          const phase = data.user?.currentPhase || 'RESET';
          setUserPhase(phase as PhaseId);
        }
      } catch (error) {
        console.error('Error fetching user phase:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchUserPhase();
  }, []);

  // Calcular terapias según fase y energía
  const { principal: suggestedPrincipal, secundarias } = selectTherapiesForDay(
    userPhase,
    selectedEnergy
  );

  // Actualizar selección cuando cambia la energía (sin guardar historial)
  useEffect(() => {
    if (suggestedPrincipal && currentStep === 'propuesta') {
      setSelectedPrincipal(suggestedPrincipal);
      setSelectedSecundaria(null);
    }
  }, [selectedEnergy, suggestedPrincipal, currentStep]);

  const handleEnergySelect = (energy: EnergyLevel) => {
    setSelectedEnergy(energy);
  };

  const handleEnergySkip = () => {
    // Continuar sin elegir energía (usar defecto)
    setCurrentStep('propuesta');
  };

  const handleFinish = () => {
    // Reiniciar el flujo (sin guardar nada)
    setCurrentStep('apertura');
    setSelectedEnergy(null);
    setSelectedPrincipal(null);
    setSelectedSecundaria(null);
  };

  // Combinar principal sugerida + secundarias para mostrar
  const therapiesToShow = suggestedPrincipal 
    ? [suggestedPrincipal, ...secundarias]
    : secundarias;

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-8 h-8 text-amber-500 animate-spin mx-auto" />
          <p className="text-stone-500">Preparando tu día...</p>
        </div>
      </div>
    );
  }

  // Pasos visibles (sin el de energía en los puntos para mantener sencillez)
  const visibleSteps: DayStep[] = ['apertura', 'energia', 'propuesta', 'terapia', 'cierre'];

  return (
    <div className="min-h-[calc(100vh-200px)]">
      {/* Indicador de progreso sutil (solo puntos, sin números ni nombres) */}
      <div className="flex justify-center gap-2 py-4">
        {visibleSteps.map((step) => (
          <div
            key={step}
            className={`w-2 h-2 rounded-full transition-colors ${
              currentStep === step
                ? 'bg-amber-500'
                : 'bg-stone-200'
            }`}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        {currentStep === 'apertura' && (
          <AperturaScreen
            key="apertura"
            onContinue={() => setCurrentStep('energia')}
          />
        )}

        {currentStep === 'energia' && (
          <EnergiaScreen
            key="energia"
            selectedEnergy={selectedEnergy}
            onSelect={(energy) => {
              handleEnergySelect(energy);
              setCurrentStep('propuesta');
            }}
            onSkip={handleEnergySkip}
            onBack={() => setCurrentStep('apertura')}
          />
        )}

        {currentStep === 'propuesta' && (
          <PropuestaScreen
            key="propuesta"
            therapies={therapiesToShow}
            selectedPrincipal={selectedPrincipal}
            selectedSecundaria={selectedSecundaria}
            onSelectPrincipal={setSelectedPrincipal}
            onSelectSecundaria={setSelectedSecundaria}
            onContinue={() => setCurrentStep('terapia')}
            onBack={() => setCurrentStep('energia')}
          />
        )}

        {currentStep === 'terapia' && selectedPrincipal && (
          <TerapiaScreen
            key="terapia"
            therapy={selectedPrincipal}
            onContinue={() => setCurrentStep('cierre')}
            onBack={() => setCurrentStep('propuesta')}
          />
        )}

        {currentStep === 'cierre' && (
          <CierreScreen
            key="cierre"
            onFinish={handleFinish}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
