'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Sparkles,
  Heart,
  Star,
  Play,
  Check,
  Info,
  Wind,
} from 'lucide-react';
import {
  getTherapiesForPhase,
  getCoreTherapiesForPhase,
  SUPPORT_TOOLS_MESSAGES,
  type TherapyLibraryItem,
} from '@/lib/system-config';

interface SupportToolsProps {
  phaseId: string;
  capacityLevel?: 'BAJA' | 'MEDIA' | 'BUENA';
}

// Componente para mostrar la ficha completa de una terapia
function TherapyCardExpanded({ therapy }: { therapy: TherapyLibraryItem }) {
  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="overflow-hidden"
    >
      <div className="pt-4 space-y-4">
        {/* 1. ¿Qué es? */}
        <div>
          <h5 className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1">
            ¿Qué es?
          </h5>
          <p className="text-sm text-stone-600 leading-relaxed">
            {therapy.card.whatIs}
          </p>
        </div>

        {/* 2. ¿Para qué puede ayudarte? */}
        <div>
          <h5 className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">
            ¿Para qué puede ayudarte?
          </h5>
          <ul className="space-y-1.5">
            {therapy.card.benefits.map((benefit, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm text-stone-600">
                <Check className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 3. ¿Cuándo puede ser útil? */}
        <div>
          <h5 className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1">
            ¿Cuándo puede ser útil?
          </h5>
          <p className="text-sm text-stone-500 italic">
            {therapy.card.whenUseful}
          </p>
        </div>

        {/* 4. ¿Cuándo NO usarla o bajar intensidad? */}
        <div className="bg-amber-50/50 rounded-lg p-3">
          <h5 className="text-xs font-semibold text-amber-600 uppercase tracking-wide mb-1 flex items-center gap-1">
            <AlertTriangle className="h-3 w-3" />
            ¿Cuándo NO usarla o bajar intensidad?
          </h5>
          <p className="text-sm text-amber-700">
            {therapy.card.whenAvoid}
          </p>
        </div>

        {/* 5. Cómo empezar (opción mínima) */}
        <div className="bg-emerald-50/50 rounded-lg p-3">
          <h5 className="text-xs font-semibold text-emerald-600 uppercase tracking-wide mb-1">
            Cómo empezar (opción mínima)
          </h5>
          <p className="text-sm text-emerald-700">
            {therapy.card.howToStart}
          </p>
        </div>

        {/* Advertencia sensible si existe */}
        {therapy.sensitiveWarning && (
          <div className="bg-red-50 border border-red-100 rounded-lg p-3">
            <p className="text-sm text-red-700 flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" />
              {therapy.sensitiveWarning}
            </p>
          </div>
        )}

        {/* 6. Mensaje regulador final */}
        <div className="bg-stone-100 rounded-lg p-4 text-center">
          <p className="text-sm text-stone-600 italic font-medium">
            💜 {therapy.card.regulatorMessage}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

// Componente para una terapia individual
function TherapyItem({ therapy, isCore }: { therapy: TherapyLibraryItem; isCore?: boolean }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-xl border overflow-hidden transition-colors ${
        isCore
          ? 'bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200'
          : 'bg-white border-stone-200'
      }`}
    >
      {/* Header de la terapia */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 text-left flex items-start justify-between gap-3 hover:bg-white/50 transition-colors"
      >
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            {/* Badge núcleo */}
            {isCore && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-xs font-medium">
                <Star className="h-3 w-3" />
                Núcleo
              </span>
            )}
            {/* Badge video */}
            {therapy.hasVideo && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 text-xs">
                <Play className="h-3 w-3" />
                Video
              </span>
            )}
            {/* Badge intensidad */}
            <span className={`text-xs px-2 py-0.5 rounded-full ${
              therapy.intensity === 'suave' 
                ? 'bg-emerald-100 text-emerald-700'
                : therapy.intensity === 'media'
                ? 'bg-sky-100 text-sky-700'
                : 'bg-red-100 text-red-700'
            }`}>
              {therapy.intensity === 'suave' ? 'Suave' : therapy.intensity === 'media' ? 'Media' : 'Activa'}
            </span>
          </div>
          <h4 className={`font-medium text-base ${
            isCore ? 'text-amber-900' : 'text-stone-800'
          }`}>
            {therapy.name}
          </h4>
          <p className="text-sm text-stone-500 mt-1 line-clamp-2">
            {therapy.card.whatIs.slice(0, 120)}...
          </p>
        </div>
        <div className="flex-shrink-0">
          {expanded ? (
            <ChevronUp className="h-5 w-5 text-stone-400" />
          ) : (
            <ChevronDown className="h-5 w-5 text-stone-400" />
          )}
        </div>
      </button>

      {/* Ficha expandida */}
      <AnimatePresence>
        {expanded && (
          <div className="px-4 pb-4">
            <TherapyCardExpanded therapy={therapy} />
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// Componente principal
export function SupportTools({ phaseId, capacityLevel = 'MEDIA' }: SupportToolsProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Obtener terapias filtradas (núcleo primero, luego apoyo)
  const therapies = getTherapiesForPhase(phaseId, capacityLevel, 4);
  const coreTherapies = getCoreTherapiesForPhase(phaseId, capacityLevel);
  
  // Mensajes del sistema
  const coreMessages = SUPPORT_TOOLS_MESSAGES.core;
  const phaseWarning = SUPPORT_TOOLS_MESSAGES.phaseWarnings[phaseId as keyof typeof SUPPORT_TOOLS_MESSAGES.phaseWarnings];
  const capacityMessage = SUPPORT_TOOLS_MESSAGES.byCapacity[capacityLevel];
  
  const isActivarPhase = phaseId === 'ACTIVAR';
  const isSostenerPhase = phaseId === 'SOSTENER';
  const hasSensitiveTherapies = therapies.some(t => t.sensitiveWarning);

  if (therapies.length === 0) return null;

  return (
    <div className="mt-6">
      {/* Header colapsable */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-4 rounded-xl bg-stone-50 border border-stone-100 hover:bg-stone-100/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-stone-100">
            <Wind className="h-4 w-4 text-stone-500" />
          </div>
          <div className="text-left">
            <h3 className="font-medium text-stone-700 text-sm">Terapias de apoyo</h3>
            <p className="text-xs text-stone-500">
              Opcionales · {coreTherapies.length} terapias núcleo disponibles
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {(isActivarPhase || hasSensitiveTherapies) && (
            <span className="text-amber-500">
              <AlertTriangle className="h-4 w-4" />
            </span>
          )}
          {isExpanded ? (
            <ChevronUp className="h-5 w-5 text-stone-400" />
          ) : (
            <ChevronDown className="h-5 w-5 text-stone-400" />
          )}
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
            <div className="pt-4 space-y-4">
              {/* Mensaje principal de opcionalidad */}
              <div className="bg-white rounded-xl border border-stone-100 p-4">
                <div className="flex items-start gap-3">
                  <Info className="h-5 w-5 text-stone-400 flex-shrink-0 mt-0.5" />
                  <div className="space-y-2">
                    <p className="text-sm text-stone-600">
                      {coreMessages.libraryNote}
                    </p>
                    <p className="text-xs text-stone-500">
                      Elige una o dos opciones máximo. No intentes hacerlas todas.
                    </p>
                  </div>
                </div>
              </div>

              {/* Mensaje de capacidad del día */}
              <div className={`rounded-xl p-4 ${
                capacityLevel === 'BAJA' 
                  ? 'bg-violet-50 border border-violet-100'
                  : capacityLevel === 'BUENA'
                  ? 'bg-emerald-50 border border-emerald-100'
                  : 'bg-sky-50 border border-sky-100'
              }`}>
                <p className={`text-sm ${
                  capacityLevel === 'BAJA' 
                    ? 'text-violet-700'
                    : capacityLevel === 'BUENA'
                    ? 'text-emerald-700'
                    : 'text-sky-700'
                }`}>
                  {capacityLevel === 'BAJA' ? '💜 ' : capacityLevel === 'BUENA' ? '✨ ' : '💙 '}
                  {capacityMessage}
                </p>
              </div>

              {/* Advertencias de fase ACTIVAR */}
              {isActivarPhase && phaseWarning && (
                <motion.div
                  initial={{ scale: 0.95 }}
                  animate={{ scale: 1 }}
                  className="bg-amber-50 border border-amber-200 rounded-xl p-4"
                >
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-amber-800 text-sm mb-1">
                        Advertencia importante
                      </h4>
                      <p className="text-xs text-amber-700">
                        {phaseWarning}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Nota de autosuficiencia - FASE SOSTENER */}
              {isSostenerPhase && (
                <motion.div
                  initial={{ scale: 0.95 }}
                  animate={{ scale: 1 }}
                  className="bg-emerald-50 border border-emerald-200 rounded-xl p-4"
                >
                  <div className="flex items-start gap-3">
                    <Sparkles className="h-5 w-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm text-emerald-700">
                        🌱 En SOSTENER, tu cuerpo ya sabe regularse. Las herramientas son para 
                        momentos puntuales, no para uso continuo. Confía en tu capacidad de autorregulación.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Sección de terapias núcleo */}
              {coreTherapies.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-amber-500" />
                    <h4 className="text-sm font-medium text-stone-700">
                      Terapias núcleo del sistema
                    </h4>
                  </div>
                  <p className="text-xs text-stone-500 -mt-1 ml-6">
                    Representan la identidad de EquilibraNatura. Incluyen video explicativo.
                  </p>
                  <div className="space-y-3">
                    {coreTherapies.map((therapy) => (
                      <TherapyItem key={therapy.id} therapy={therapy} isCore={true} />
                    ))}
                  </div>
                </div>
              )}

              {/* Sección de terapias de apoyo (si hay espacio) */}
              {therapies.filter(t => !t.isCore).length > 0 && (
                <div className="space-y-3 pt-4 border-t border-stone-100">
                  <h4 className="text-sm font-medium text-stone-600">
                    Otras opciones de apoyo
                  </h4>
                  <p className="text-xs text-stone-500 -mt-1">
                    Seleccionadas según tu fase y capacidad actual.
                  </p>
                  <div className="space-y-3">
                    {therapies.filter(t => !t.isCore).map((therapy) => (
                      <TherapyItem key={therapy.id} therapy={therapy} isCore={false} />
                    ))}
                  </div>
                </div>
              )}

              {/* ACCESO EXTERNO - Bloque ético, no directivo */}
              {process.env.NEXT_PUBLIC_EXTERNAL_STORE_URL && (
                <div className="pt-4 border-t border-stone-100">
                  <p className="text-xs text-stone-400">
                    <span className="font-medium text-stone-500">
                      {SUPPORT_TOOLS_MESSAGES.externalAccess.title}
                    </span>
                  </p>
                  <p className="text-xs text-stone-400 mt-1">
                    Si decides explorar este tipo de apoyo, puedes ver opciones organizadas por fase{' '}
                    <a
                      href={process.env.NEXT_PUBLIC_EXTERNAL_STORE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-stone-500 transition-colors"
                    >
                      aquí
                    </a>
                    .
                  </p>
                </div>
              )}

              {/* Principios fundamentales */}
              <div className="bg-stone-50 rounded-xl p-4 space-y-2">
                <h5 className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">
                  Principios del sistema
                </h5>
                <p className="text-xs text-stone-500 flex items-start gap-2">
                  <span className="text-stone-400">•</span>
                  {coreMessages.notRequired}
                </p>
                <p className="text-xs text-stone-500 flex items-start gap-2">
                  <span className="text-stone-400">•</span>
                  {coreMessages.lessIsMore}
                </p>
                <p className="text-xs text-stone-500 flex items-start gap-2">
                  <span className="text-stone-400">•</span>
                  {coreMessages.neverAllAtOnce}
                </p>
                <p className="text-xs text-stone-500 flex items-start gap-2">
                  <span className="text-stone-400">•</span>
                  {coreMessages.noChecklist}
                </p>
              </div>

              {/* Mensaje final */}
              <div className="text-center py-4">
                <p className="text-xs text-stone-400 italic flex items-center justify-center gap-1">
                  <Heart className="h-3 w-3" />
                  Esto te acompaña si lo necesitas.<br />
                  No te exige ni te evalúa.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default SupportTools;
