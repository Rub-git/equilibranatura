"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Leaf, Apple, Activity, Heart, 
  ChevronDown, ChevronUp, Check, Circle,
  ArrowRight, Info, Sparkles, Download, Users, MessageCircle, User, Settings, Clock, Bell
} from "lucide-react";
import { SYSTEM_CONFIG, getPhaseById, getRecommendedLevel, ModulePhase, getProgramFeatures } from "@/lib/system-config";
import { CapacityLevel } from "@/lib/checkin-logic";
import SupportTools from "./support-tools";

const PHASE_ICONS: Record<string, any> = {
  RESET: Leaf,
  NUTRIR: Apple,
  ACTIVAR: Activity,
  SOSTENER: Heart
};

const FEATURE_ICONS: Record<string, any> = {
  Download,
  Users,
  MessageCircle,
  User,
  Settings,
  Clock,
  Bell
};

const PHASE_COLORS: Record<string, { bg: string; text: string; border: string; light: string }> = {
  RESET: { bg: 'bg-emerald-500', text: 'text-emerald-700', border: 'border-emerald-200', light: 'bg-emerald-50' },
  NUTRIR: { bg: 'bg-amber-500', text: 'text-amber-700', border: 'border-amber-200', light: 'bg-amber-50' },
  ACTIVAR: { bg: 'bg-sky-500', text: 'text-sky-700', border: 'border-sky-200', light: 'bg-sky-50' },
  SOSTENER: { bg: 'bg-purple-500', text: 'text-purple-700', border: 'border-purple-200', light: 'bg-purple-50' }
};

interface PhaseJourneyProps {
  currentPhase: string;
  capacityLevel?: CapacityLevel;
  compact?: boolean;
  programType?: string;
}

export function PhaseJourney({ currentPhase, capacityLevel = 'MEDIA', compact = false, programType = 'GRUPAL' }: PhaseJourneyProps) {
  const [expandedPhase, setExpandedPhase] = useState<string | null>(currentPhase);
  const phases = SYSTEM_CONFIG.activeModule.phases;
  const currentPhaseIndex = phases.findIndex(p => p.id === currentPhase);
  const recommendedLevel = getRecommendedLevel(capacityLevel);
  const programFeatures = getProgramFeatures(programType);

  if (compact) {
    return <CompactPhaseView currentPhase={currentPhase} capacityLevel={capacityLevel} programType={programType} />;
  }

  return (
    <div className="space-y-6">
      {/* Mensaje principal del sistema */}
      <div className="bg-[#F5EDE6]/50 rounded-xl p-4 border border-[#D4A574]/20">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-[#8B7355] flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-[#5D5348] text-sm leading-relaxed">
              {SYSTEM_CONFIG.coreMessages.noFailure}
            </p>
            <p className="text-[#5D5348]/70 text-xs mt-2">
              {SYSTEM_CONFIG.coreMessages.returnNormalized}
            </p>
          </div>
        </div>
      </div>

      {/* Fases */}
      <div className="space-y-3">
        {phases.map((phase, index) => {
          const isCurrentPhase = phase.id === currentPhase;
          const isPastPhase = index < currentPhaseIndex;
          const isFuturePhase = index > currentPhaseIndex;
          const isExpanded = expandedPhase === phase.id;
          const Icon = PHASE_ICONS[phase.id];
          const colors = PHASE_COLORS[phase.id];

          return (
            <motion.div
              key={phase.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`rounded-xl border overflow-hidden transition-all duration-300 ${
                isCurrentPhase 
                  ? `${colors.border} ${colors.light}` 
                  : 'border-gray-100 bg-white/60'
              }`}
            >
              {/* Header de la fase */}
              <button
                onClick={() => setExpandedPhase(isExpanded ? null : phase.id)}
                className="w-full p-4 flex items-center gap-4 text-left"
              >
                {/* Indicador de fase */}
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                  isCurrentPhase ? colors.bg : isPastPhase ? 'bg-gray-200' : 'bg-gray-100'
                }`}>
                  {isPastPhase ? (
                    <Check className="w-5 h-5 text-white" />
                  ) : (
                    <Icon className={`w-5 h-5 ${isCurrentPhase ? 'text-white' : 'text-gray-400'}`} />
                  )}
                </div>

                {/* Info de la fase */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className={`font-semibold ${
                      isCurrentPhase ? colors.text : isFuturePhase ? 'text-gray-400' : 'text-gray-600'
                    }`}>
                      {phase.name}
                    </h3>
                    {isCurrentPhase && (
                      <span className="px-2 py-0.5 bg-white/60 rounded-full text-xs font-medium text-[#8B7355]">
                        Tu momento actual
                      </span>
                    )}
                  </div>
                  <p className={`text-sm ${
                    isCurrentPhase ? 'text-[#5D5348]/80' : 'text-gray-400'
                  }`}>
                    {phase.subtitle}
                  </p>
                </div>

                {/* Expand/Collapse */}
                <div className={isCurrentPhase ? colors.text : 'text-gray-300'}>
                  {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </div>
              </button>

              {/* Contenido expandido */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <PhaseDetails 
                      phase={phase} 
                      isCurrentPhase={isCurrentPhase}
                      recommendedLevel={recommendedLevel}
                      capacityLevel={capacityLevel}
                      colors={colors}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* Mensaje de cierre */}
      <div className="text-center py-4">
        <p className="text-sm text-[#5D5348]/60 italic">
          {SYSTEM_CONFIG.coreMessages.phase4Never_ends}
        </p>
      </div>
    </div>
  );
}

// Detalles de una fase expandida
function PhaseDetails({ 
  phase, 
  isCurrentPhase, 
  recommendedLevel,
  capacityLevel,
  colors 
}: { 
  phase: ModulePhase; 
  isCurrentPhase: boolean;
  recommendedLevel: 'minimum' | 'optimal';
  capacityLevel: CapacityLevel;
  colors: { bg: string; text: string; border: string; light: string };
}) {
  const [activeLevel, setActiveLevel] = useState<'minimum' | 'optimal'>(recommendedLevel);

  return (
    <div className="px-4 pb-4 space-y-4">
      {/* Descripción suave */}
      <p className="text-sm text-[#5D5348]/80 leading-relaxed pl-14">
        {phase.gentleDescription}
      </p>

      {/* Duración flexible */}
      <div className="pl-14">
        <p className="text-xs text-[#5D5348]/50">
          <span className="font-medium">Duración:</span> {phase.duration} — {phase.durationNote}
        </p>
      </div>

      {/* Selector de niveles */}
      {isCurrentPhase && (
        <div className="pl-14 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#C4785A]" />
            <span className="text-sm font-medium text-[#8B7355]">
              Hoy tu capacidad es {capacityLevel === 'BAJA' ? 'baja' : capacityLevel === 'MEDIA' ? 'media' : 'buena'}
            </span>
          </div>

          {/* Tabs de niveles */}
          <div className="flex gap-2">
            {phase.levels.map(level => (
              <button
                key={level.id}
                onClick={() => setActiveLevel(level.id)}
                className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                  activeLevel === level.id
                    ? `${colors.light} ${colors.text} border ${colors.border}`
                    : 'bg-gray-50 text-gray-500 border border-transparent hover:bg-gray-100'
                } ${level.id === recommendedLevel ? 'ring-2 ring-offset-1 ring-[#C4785A]/30' : ''}`}
              >
                {level.name}
                {level.id === recommendedLevel && (
                  <span className="ml-1 text-xs text-[#C4785A]">• recomendado hoy</span>
                )}
              </button>
            ))}
          </div>

          {/* Recomendaciones del nivel activo */}
          <div className="bg-white/80 rounded-lg p-4 space-y-2">
            <p className="text-xs text-[#5D5348]/60 mb-3">
              {phase.levels.find(l => l.id === activeLevel)?.description}
            </p>
            <ul className="space-y-2">
              {phase.levels.find(l => l.id === activeLevel)?.recommendations.map((rec, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-[#5D5348]">
                  <Circle className="w-2 h-2 mt-1.5 flex-shrink-0 fill-current text-[#C4785A]" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Señales internas */}
      {isCurrentPhase && (
        <div className="pl-14">
          <p className="text-xs font-medium text-[#8B7355] mb-2">Señales de bienestar en esta fase:</p>
          <div className="flex flex-wrap gap-2">
            {phase.signals.map((signal, i) => (
              <span 
                key={i} 
                className="px-2 py-1 bg-white/60 rounded-full text-xs text-[#5D5348]/70"
              >
                {signal}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Herramientas de apoyo - Opcionales, nunca obligatorias */}
      {isCurrentPhase && (
        <div className="pl-14">
          <SupportTools 
            phaseId={phase.id} 
            capacityLevel={capacityLevel}
          />
        </div>
      )}

      {/* Mensaje de transición/permanencia */}
      {isCurrentPhase && (
        <div className="pl-14 pt-2">
          <p className="text-xs text-[#5D5348]/50 italic">
            {phase.stayMessage}
          </p>
        </div>
      )}
    </div>
  );
}

// Vista compacta para el dashboard principal
function CompactPhaseView({ currentPhase, capacityLevel, programType = 'GRUPAL' }: { currentPhase: string; capacityLevel: CapacityLevel; programType?: string }) {
  const phase = getPhaseById(currentPhase);
  if (!phase) return null;

  const Icon = PHASE_ICONS[currentPhase];
  const colors = PHASE_COLORS[currentPhase];
  const recommendedLevel = getRecommendedLevel(capacityLevel);
  const currentLevel = phase.levels.find(l => l.id === recommendedLevel);
  const programFeatures = getProgramFeatures(programType);

  return (
    <div className={`rounded-xl ${colors.light} border ${colors.border} p-4`}>
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-8 h-8 rounded-full ${colors.bg} flex items-center justify-center`}>
          <Icon className="w-4 h-4 text-white" />
        </div>
        <div>
          <h3 className={`font-semibold ${colors.text}`}>{phase.name}</h3>
          <p className="text-xs text-[#5D5348]/60">{phase.subtitle}</p>
        </div>
      </div>

      <p className="text-sm text-[#5D5348]/80 mb-3">
        {phase.gentleDescription}
      </p>

      {/* Nivel recomendado para hoy */}
      <div className="bg-white/60 rounded-lg p-3">
        <p className="text-xs font-medium text-[#8B7355] mb-2">
          Hoy, con tu capacidad {capacityLevel === 'BAJA' ? 'baja' : capacityLevel === 'MEDIA' ? 'media' : 'buena'}, 
          el nivel <span className={colors.text}>{currentLevel?.name}</span> es suficiente:
        </p>
        <ul className="space-y-1">
          {currentLevel?.recommendations.slice(0, 3).map((rec, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-[#5D5348]">
              <Circle className="w-1.5 h-1.5 mt-1.5 flex-shrink-0 fill-current text-[#C4785A]" />
              <span>{rec}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Beneficios del programa - Especialmente visible para GRUPAL */}
      {programFeatures.phaseFeatures && (
        <div className="mt-4 pt-3 border-t border-[#D4A574]/20">
          <p className="text-xs font-medium text-[#8B7355] mb-2">
            {programFeatures.phaseFeatures.title}
          </p>
          <div className="grid grid-cols-3 gap-2">
            {programFeatures.phaseFeatures.items.map((item, i) => {
              const FeatureIcon = FEATURE_ICONS[item.icon] || Download;
              return (
                <div key={i} className="text-center">
                  <div className="w-8 h-8 rounded-full bg-[#D4A574]/10 flex items-center justify-center mx-auto mb-1">
                    <FeatureIcon className="w-4 h-4 text-[#C4785A]" />
                  </div>
                  <p className="text-xs text-[#5D5348] font-medium leading-tight">{item.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <p className="text-xs text-[#5D5348]/50 mt-3 italic text-center">
        {phase.stayMessage}
      </p>
    </div>
  );
}
