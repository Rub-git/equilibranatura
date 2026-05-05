// Motor suave de transición de fase
// Basado en tendencias de 7-10 días

import { ProgramPhase, CapacityLevel, BodyState } from '@prisma/client';

interface CheckInData {
  energyLevel: number;
  stressLevel: number;
  capacityLevel: CapacityLevel;
  bodyState: BodyState;
  createdAt: Date;
}

// Umbrales para sugerencia de transición
const TRANSITION_CONFIG = {
  minDaysForAnalysis: 7,
  optimalDays: 10,
  energyThreshold: 3.5, // Promedio >= 3.5 = energía media/alta
  stressThreshold: 2.5, // Promedio <= 2.5 = estrés estable
  goodCapacityPercentage: 60, // Al menos 60% de días con capacidad MEDIA o BUENA
};

// Mensajes de sugerencia de fase (suaves, no obligatorios)
export const PHASE_SUGGESTION_MESSAGES: Record<ProgramPhase, string> = {
  RESET: 'Podría ser buen momento para explorar la fase NUTRIR. Tu cuerpo parece estar respondiendo bien.',
  NUTRIR: 'Tu sistema muestra señales de estabilidad. Cuando te sientas listo/a, la fase ACTIVAR podría ser el siguiente paso.',
  ACTIVAR: 'Has mantenido buena vitalidad. La fase SOSTENER puede ayudarte a consolidar lo logrado.',
  SOSTENER: 'Estás en una fase de mantenimiento. Continúa así.',
};

// Orden de fases para transición
const PHASE_ORDER: ProgramPhase[] = ['RESET', 'NUTRIR', 'ACTIVAR', 'SOSTENER'];

export function getNextPhase(currentPhase: ProgramPhase): ProgramPhase | null {
  const currentIndex = PHASE_ORDER.indexOf(currentPhase);
  if (currentIndex === -1 || currentIndex >= PHASE_ORDER.length - 1) {
    return null; // Ya está en SOSTENER o fase desconocida
  }
  return PHASE_ORDER[currentIndex + 1];
}

export interface PhaseSuggestion {
  shouldSuggest: boolean;
  nextPhase: ProgramPhase | null;
  message: string | null;
  confidence: 'low' | 'medium' | 'high';
  dataPoints: number;
}

// Analiza tendencias y determina si sugerir transición
export function analyzePhaseTransition(
  checkIns: CheckInData[],
  currentPhase: ProgramPhase,
  phaseStartedAt: Date | null
): PhaseSuggestion {
  // Si no hay suficientes datos
  if (checkIns.length < TRANSITION_CONFIG.minDaysForAnalysis) {
    return {
      shouldSuggest: false,
      nextPhase: null,
      message: null,
      confidence: 'low',
      dataPoints: checkIns.length,
    };
  }

  // Verificar que lleva al menos 7 días en la fase actual
  if (phaseStartedAt) {
    const daysInPhase = Math.floor((Date.now() - phaseStartedAt.getTime()) / (1000 * 60 * 60 * 24));
    if (daysInPhase < TRANSITION_CONFIG.minDaysForAnalysis) {
      return {
        shouldSuggest: false,
        nextPhase: null,
        message: null,
        confidence: 'low',
        dataPoints: checkIns.length,
      };
    }
  }

  // Tomar últimos 10 días (o los disponibles)
  const recentCheckIns = checkIns
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, TRANSITION_CONFIG.optimalDays);

  // Calcular métricas
  const avgEnergy = recentCheckIns.reduce((sum, c) => sum + c.energyLevel, 0) / recentCheckIns.length;
  const avgStress = recentCheckIns.reduce((sum, c) => sum + c.stressLevel, 0) / recentCheckIns.length;
  
  const goodCapacityDays = recentCheckIns.filter(
    c => c.capacityLevel === 'MEDIA' || c.capacityLevel === 'BUENA'
  ).length;
  const goodCapacityPercentage = (goodCapacityDays / recentCheckIns.length) * 100;

  // Evaluar si cumple criterios de transición
  const meetsEnergyThreshold = avgEnergy >= TRANSITION_CONFIG.energyThreshold;
  const meetsStressThreshold = avgStress <= TRANSITION_CONFIG.stressThreshold;
  const meetsCapacityThreshold = goodCapacityPercentage >= TRANSITION_CONFIG.goodCapacityPercentage;

  // Calcular confianza
  const criteriasMet = [meetsEnergyThreshold, meetsStressThreshold, meetsCapacityThreshold].filter(Boolean).length;
  const confidence: 'low' | 'medium' | 'high' = 
    criteriasMet === 3 ? 'high' : 
    criteriasMet === 2 ? 'medium' : 'low';

  // Si ya está en SOSTENER, no sugerir cambio
  if (currentPhase === 'SOSTENER') {
    return {
      shouldSuggest: false,
      nextPhase: null,
      message: PHASE_SUGGESTION_MESSAGES.SOSTENER,
      confidence,
      dataPoints: recentCheckIns.length,
    };
  }

  // Sugerir si cumple al menos 2 de 3 criterios
  const shouldSuggest = criteriasMet >= 2;
  const nextPhase = shouldSuggest ? getNextPhase(currentPhase) : null;

  return {
    shouldSuggest,
    nextPhase,
    message: shouldSuggest ? PHASE_SUGGESTION_MESSAGES[currentPhase] : null,
    confidence,
    dataPoints: recentCheckIns.length,
  };
}

// --- RESET Adaptación (días 1-5) ---

export interface ResetAdaptationResult {
  isInAdaptation: boolean;
  showAdaptationMessage: boolean;
  message: string | null;
  suggestions: string[];
}

// Mensajes reguladores para adaptación RESET
const RESET_ADAPTATION_MESSAGES = [
  'Es normal sentir cambios durante los primeros días. Tu cuerpo está comenzando a ajustarse.',
  'Algunos días pueden sentirse más desafiantes que otros. Esto es parte del proceso de regulación.',
  'Tu cuerpo está en un período de adaptación. Dale tiempo y sé gentil contigo.',
];

// Sugerencias suaves para intensificación
const RESET_SOFT_SUGGESTIONS = [
  'Considera aumentar tu hidratación hoy',
  'Un poco de descanso extra puede ser beneficioso',
  'Una caminata suave puede ayudar a tu cuerpo',
  'Permítete pausas durante el día',
  'Escucha lo que tu cuerpo necesita sin forzar',
];

export function analyzeResetAdaptation(
  checkIns: CheckInData[],
  phaseStartedAt: Date | null,
  currentPhase: ProgramPhase
): ResetAdaptationResult {
  // Solo aplica a fase RESET
  if (currentPhase !== 'RESET') {
    return {
      isInAdaptation: false,
      showAdaptationMessage: false,
      message: null,
      suggestions: [],
    };
  }

  // Verificar si está en días 1-5
  const daysInPhase = phaseStartedAt 
    ? Math.floor((Date.now() - phaseStartedAt.getTime()) / (1000 * 60 * 60 * 24)) + 1
    : 1;

  const isInAdaptation = daysInPhase <= 5;

  if (!isInAdaptation || checkIns.length === 0) {
    return {
      isInAdaptation,
      showAdaptationMessage: false,
      message: null,
      suggestions: [],
    };
  }

  // Analizar check-ins recientes para detectar intensificación
  const recentCheckIns = checkIns.slice(0, 3); // Últimos 3 días
  
  // Detectar señales de intensificación
  const hasLowEnergy = recentCheckIns.some(c => c.energyLevel <= 2);
  const hasHighStress = recentCheckIns.some(c => c.stressLevel >= 4);
  const hasDiscomfort = recentCheckIns.some(c => 
    c.bodyState === 'CARGADO' || c.bodyState === 'DOLOR' || c.bodyState === 'INFLAMACION'
  );
  const hasLowCapacity = recentCheckIns.some(c => c.capacityLevel === 'BAJA');

  // Si hay señales de intensificación, mostrar mensaje regulador
  const showAdaptationMessage = hasLowEnergy || hasHighStress || hasDiscomfort || hasLowCapacity;

  if (!showAdaptationMessage) {
    return {
      isInAdaptation: true,
      showAdaptationMessage: false,
      message: null,
      suggestions: [],
    };
  }

  // Seleccionar mensaje aleatorio
  const message = RESET_ADAPTATION_MESSAGES[Math.floor(Math.random() * RESET_ADAPTATION_MESSAGES.length)];

  // Seleccionar 2-3 sugerencias relevantes
  const shuffled = [...RESET_SOFT_SUGGESTIONS].sort(() => 0.5 - Math.random());
  const suggestions = shuffled.slice(0, 2 + Math.floor(Math.random() * 2));

  return {
    isInAdaptation: true,
    showAdaptationMessage: true,
    message,
    suggestions,
  };
}
