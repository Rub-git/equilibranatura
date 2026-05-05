"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lightbulb, X, Droplets, Moon, Footprints, Pause, Heart, ArrowRight } from "lucide-react";

interface PhaseSuggestion {
  shouldSuggest: boolean;
  nextPhase: string | null;
  message: string | null;
  confidence: 'low' | 'medium' | 'high';
  dataPoints: number;
}

interface ResetAdaptation {
  isInAdaptation: boolean;
  showAdaptationMessage: boolean;
  message: string | null;
  suggestions: string[];
}

interface PhaseSuggestionData {
  phaseSuggestion: PhaseSuggestion | null;
  resetAdaptation: ResetAdaptation | null;
  currentPhase: string;
}

// Iconos para sugerencias
const SUGGESTION_ICONS: Record<string, React.ReactNode> = {
  'hidratación': <Droplets className="w-4 h-4" />,
  'descanso': <Moon className="w-4 h-4" />,
  'caminata': <Footprints className="w-4 h-4" />,
  'pausas': <Pause className="w-4 h-4" />,
  'default': <Heart className="w-4 h-4" />,
};

function getSuggestionIcon(suggestion: string): React.ReactNode {
  const lower = suggestion.toLowerCase();
  if (lower.includes('hidratación')) return SUGGESTION_ICONS['hidratación'];
  if (lower.includes('descanso')) return SUGGESTION_ICONS['descanso'];
  if (lower.includes('caminata')) return SUGGESTION_ICONS['caminata'];
  if (lower.includes('pausas')) return SUGGESTION_ICONS['pausas'];
  return SUGGESTION_ICONS['default'];
}

export function PhaseSuggestions() {
  const [data, setData] = useState<PhaseSuggestionData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [dismissedPhase, setDismissedPhase] = useState(false);
  const [dismissedAdaptation, setDismissedAdaptation] = useState(false);

  useEffect(() => {
    async function fetchSuggestions() {
      try {
        const res = await fetch('/api/user/phase-suggestion');
        if (res.ok) {
          const result = await res.json();
          setData(result);
        }
      } catch (error) {
        console.error('Error fetching suggestions:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchSuggestions();
  }, []);

  if (isLoading || !data) return null;

  const { phaseSuggestion, resetAdaptation } = data;

  // Mostrar adaptación RESET si aplica
  const showResetAdaptation = resetAdaptation?.showAdaptationMessage && !dismissedAdaptation;
  
  // Mostrar sugerencia de fase si aplica y confianza es media o alta
  const showPhaseSuggestion = phaseSuggestion?.shouldSuggest && 
    phaseSuggestion?.message && 
    (phaseSuggestion.confidence === 'medium' || phaseSuggestion.confidence === 'high') &&
    !dismissedPhase;

  if (!showResetAdaptation && !showPhaseSuggestion) return null;

  return (
    <div className="space-y-4 mb-6">
      {/* Mensaje de adaptación RESET */}
      <AnimatePresence>
        {showResetAdaptation && resetAdaptation && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="card bg-amber-50/80 border border-amber-200/50 p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-amber-600 text-sm font-medium">Período de adaptación</span>
                </div>
                <p className="text-[#5D5348] text-sm leading-relaxed mb-3">
                  {resetAdaptation.message}
                </p>
                {resetAdaptation.suggestions.length > 0 && (
                  <div className="space-y-1.5">
                    {resetAdaptation.suggestions.map((suggestion, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm text-[#5D5348]/70">
                        <span className="text-amber-500">{getSuggestionIcon(suggestion)}</span>
                        {suggestion}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <button
                onClick={() => setDismissedAdaptation(true)}
                className="text-[#5D5348]/40 hover:text-[#5D5348]/60 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sugerencia de transición de fase */}
      <AnimatePresence>
        {showPhaseSuggestion && phaseSuggestion && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="card bg-[#8B9A7D]/10 border border-[#8B9A7D]/20 p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Lightbulb className="w-4 h-4 text-[#8B9A7D]" />
                  <span className="text-[#6B7A5D] text-sm font-medium">Observación</span>
                </div>
                <p className="text-[#5D5348] text-sm leading-relaxed">
                  {phaseSuggestion.message}
                </p>
                {phaseSuggestion.nextPhase && (
                  <p className="text-xs text-[#5D5348]/50 mt-2 flex items-center gap-1">
                    <ArrowRight className="w-3 h-3" />
                    El cambio de fase siempre es tu decisión.
                  </p>
                )}
              </div>
              <button
                onClick={() => setDismissedPhase(true)}
                className="text-[#5D5348]/40 hover:text-[#5D5348]/60 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
