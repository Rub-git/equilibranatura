/**
 * Sistema de Niveles de Acompañamiento
 * 
 * GRUPAL: Solo estadísticas agregadas, sin datos individuales
 * INDIVIDUAL: Acceso de lectura a check-ins y diario, sin alertas
 * PREMIUM: Lectura activa, alertas suaves, notas privadas del facilitador
 */

import { ProgramType, CapacityLevel, BodyState } from "@prisma/client";

// Definición de permisos por nivel
export const LEVEL_PERMISSIONS = {
  GRUPAL: {
    canViewIndividualCheckIns: false,
    canViewIndividualJournal: false,
    canViewAggregateStats: true,
    canRespondToJournal: false,
    canReceiveAlerts: false,
    canAddNotes: false,
    canContactProactively: false,
  },
  INDIVIDUAL: {
    canViewIndividualCheckIns: true,
    canViewIndividualJournal: true,
    canViewAggregateStats: true,
    canRespondToJournal: false,
    canReceiveAlerts: false,
    canAddNotes: false,
    canContactProactively: false,
  },
  PREMIUM: {
    canViewIndividualCheckIns: true,
    canViewIndividualJournal: true,
    canViewAggregateStats: true,
    canRespondToJournal: true,
    canReceiveAlerts: true,
    canAddNotes: true,
    canContactProactively: true,
  },
} as const;

export type LevelPermissions = typeof LEVEL_PERMISSIONS[keyof typeof LEVEL_PERMISSIONS];

/**
 * Obtiene los permisos según el tipo de programa del usuario
 */
export function getPermissionsForProgram(programType: ProgramType | null): LevelPermissions {
  if (!programType) {
    return LEVEL_PERMISSIONS.GRUPAL; // Default más restrictivo
  }
  return LEVEL_PERMISSIONS[programType];
}

/**
 * Verifica si el facilitador puede ver datos individuales de un usuario
 */
export function canViewIndividualData(userProgramType: ProgramType | null): boolean {
  const permissions = getPermissionsForProgram(userProgramType);
  return permissions.canViewIndividualCheckIns;
}

/**
 * Verifica si el facilitador puede ver el diario de un usuario
 */
export function canViewJournal(userProgramType: ProgramType | null): boolean {
  const permissions = getPermissionsForProgram(userProgramType);
  return permissions.canViewIndividualJournal;
}

/**
 * Verifica si el facilitador puede responder al diario de un usuario
 */
export function canRespondToJournal(userProgramType: ProgramType | null): boolean {
  const permissions = getPermissionsForProgram(userProgramType);
  return permissions.canRespondToJournal;
}

/**
 * Verifica si debe recibir alertas suaves para un usuario
 */
export function shouldReceiveAlerts(userProgramType: ProgramType | null): boolean {
  const permissions = getPermissionsForProgram(userProgramType);
  return permissions.canReceiveAlerts;
}

/**
 * Verifica si puede añadir notas privadas para un usuario
 */
export function canAddFacilitatorNotes(userProgramType: ProgramType | null): boolean {
  const permissions = getPermissionsForProgram(userProgramType);
  return permissions.canAddNotes;
}

// ============================================
// LÓGICA DE ALERTAS SUAVES (Solo Premium)
// ============================================

interface CheckInForAlert {
  energyLevel: number;
  stressLevel: number;
  bodyState: BodyState;
  emotionalState: number;
  capacityLevel: CapacityLevel;
  checkInDate: Date;
}

interface AlertDetection {
  type: 'LOW_ENERGY' | 'HIGH_STRESS' | 'BODY_DISCOMFORT' | 'LOW_EMOTIONAL';
  description: string;
  daysCount: number;
}

// Umbrales para alertas (configurables)
const ALERT_THRESHOLDS = {
  LOW_ENERGY: {
    threshold: 2, // energía <= 2
    consecutiveDays: 3, // 3 días consecutivos
  },
  HIGH_STRESS: {
    threshold: 4, // estrés >= 4
    consecutiveDays: 3,
  },
  BODY_DISCOMFORT: {
    states: ['DOLOR', 'INFLAMACION'] as BodyState[],
    consecutiveDays: 2,
  },
  LOW_EMOTIONAL: {
    threshold: 2, // emocional <= 2
    consecutiveDays: 3,
  },
};

/**
 * Detecta patrones que ameritan una alerta suave
 * Solo debe llamarse para usuarios PREMIUM
 */
export function detectSoftAlerts(checkIns: CheckInForAlert[]): AlertDetection[] {
  if (checkIns.length < 2) return [];
  
  const alerts: AlertDetection[] = [];
  
  // Ordenar por fecha descendente (más reciente primero)
  const sorted = [...checkIns].sort((a, b) => 
    new Date(b.checkInDate).getTime() - new Date(a.checkInDate).getTime()
  );
  
  // Solo analizar los últimos 7 días
  const recentCheckIns = sorted.slice(0, 7);
  
  // Detectar baja energía sostenida
  const lowEnergyDays = countConsecutiveDays(
    recentCheckIns,
    (c) => c.energyLevel <= ALERT_THRESHOLDS.LOW_ENERGY.threshold
  );
  if (lowEnergyDays >= ALERT_THRESHOLDS.LOW_ENERGY.consecutiveDays) {
    alerts.push({
      type: 'LOW_ENERGY',
      description: `Energía baja (${lowEnergyDays} días consecutivos). Podría beneficiarse de acompañamiento.`,
      daysCount: lowEnergyDays,
    });
  }
  
  // Detectar estrés elevado sostenido
  const highStressDays = countConsecutiveDays(
    recentCheckIns,
    (c) => c.stressLevel >= ALERT_THRESHOLDS.HIGH_STRESS.threshold
  );
  if (highStressDays >= ALERT_THRESHOLDS.HIGH_STRESS.consecutiveDays) {
    alerts.push({
      type: 'HIGH_STRESS',
      description: `Estrés elevado (${highStressDays} días consecutivos). Considerar contacto proactivo.`,
      daysCount: highStressDays,
    });
  }
  
  // Detectar malestar corporal sostenido
  const bodyDiscomfortDays = countConsecutiveDays(
    recentCheckIns,
    (c) => ALERT_THRESHOLDS.BODY_DISCOMFORT.states.includes(c.bodyState)
  );
  if (bodyDiscomfortDays >= ALERT_THRESHOLDS.BODY_DISCOMFORT.consecutiveDays) {
    alerts.push({
      type: 'BODY_DISCOMFORT',
      description: `Malestar corporal persistente (${bodyDiscomfortDays} días). Revisar evolución.`,
      daysCount: bodyDiscomfortDays,
    });
  }
  
  // Detectar estado emocional bajo sostenido
  const lowEmotionalDays = countConsecutiveDays(
    recentCheckIns,
    (c) => c.emotionalState <= ALERT_THRESHOLDS.LOW_EMOTIONAL.threshold
  );
  if (lowEmotionalDays >= ALERT_THRESHOLDS.LOW_EMOTIONAL.consecutiveDays) {
    alerts.push({
      type: 'LOW_EMOTIONAL',
      description: `Estado emocional bajo (${lowEmotionalDays} días). Acompañamiento recomendado.`,
      daysCount: lowEmotionalDays,
    });
  }
  
  return alerts;
}

/**
 * Cuenta días consecutivos que cumplen una condición
 */
function countConsecutiveDays(
  checkIns: CheckInForAlert[],
  condition: (c: CheckInForAlert) => boolean
): number {
  let count = 0;
  for (const checkIn of checkIns) {
    if (condition(checkIn)) {
      count++;
    } else {
      break; // Se rompe la racha consecutiva
    }
  }
  return count;
}

// ============================================
// ESTADÍSTICAS AGREGADAS (Para todos los niveles)
// ============================================

interface AggregateStats {
  totalUsers: number;
  activeUsers: number;
  averageEnergy: number;
  averageStress: number;
  averageEmotional: number;
  capacityDistribution: {
    BAJA: number;
    MEDIA: number;
    BUENA: number;
  };
  bodyStateDistribution: {
    LIGERO: number;
    CARGADO: number;
    DOLOR: number;
    INFLAMACION: number;
  };
  weeklyTrend: 'MEJORANDO' | 'ESTABLE' | 'REQUIERE_ATENCION';
}

interface CheckInForAggregate {
  energyLevel: number;
  stressLevel: number;
  emotionalState: number;
  capacityLevel: CapacityLevel;
  bodyState: BodyState;
  checkInDate: Date;
}

/**
 * Calcula estadísticas agregadas del grupo (anonimizadas)
 * Disponible para TODOS los niveles incluyendo GRUPAL
 */
export function calculateAggregateStats(
  checkIns: CheckInForAggregate[],
  totalUsers: number,
  activeUsers: number
): AggregateStats {
  if (checkIns.length === 0) {
    return {
      totalUsers,
      activeUsers,
      averageEnergy: 0,
      averageStress: 0,
      averageEmotional: 0,
      capacityDistribution: { BAJA: 0, MEDIA: 0, BUENA: 0 },
      bodyStateDistribution: { LIGERO: 0, CARGADO: 0, DOLOR: 0, INFLAMACION: 0 },
      weeklyTrend: 'ESTABLE',
    };
  }

  // Solo últimos 7 días
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const recentCheckIns = checkIns.filter(c => new Date(c.checkInDate) >= sevenDaysAgo);

  // Promedios
  const avgEnergy = recentCheckIns.reduce((sum, c) => sum + c.energyLevel, 0) / recentCheckIns.length;
  const avgStress = recentCheckIns.reduce((sum, c) => sum + c.stressLevel, 0) / recentCheckIns.length;
  const avgEmotional = recentCheckIns.reduce((sum, c) => sum + c.emotionalState, 0) / recentCheckIns.length;

  // Distribución de capacidad
  const capacityDist = { BAJA: 0, MEDIA: 0, BUENA: 0 };
  recentCheckIns.forEach(c => capacityDist[c.capacityLevel]++);

  // Distribución de estado corporal
  const bodyDist = { LIGERO: 0, CARGADO: 0, DOLOR: 0, INFLAMACION: 0 };
  recentCheckIns.forEach(c => bodyDist[c.bodyState]++);

  // Tendencia semanal
  let trend: 'MEJORANDO' | 'ESTABLE' | 'REQUIERE_ATENCION' = 'ESTABLE';
  if (recentCheckIns.length >= 3) {
    const sorted = [...recentCheckIns].sort((a, b) => 
      new Date(a.checkInDate).getTime() - new Date(b.checkInDate).getTime()
    );
    const firstHalf = sorted.slice(0, Math.floor(sorted.length / 2));
    const secondHalf = sorted.slice(Math.floor(sorted.length / 2));
    
    const firstAvg = firstHalf.reduce((sum, c) => sum + c.energyLevel, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, c) => sum + c.energyLevel, 0) / secondHalf.length;
    
    if (secondAvg > firstAvg + 0.3) trend = 'MEJORANDO';
    else if (secondAvg < firstAvg - 0.3) trend = 'REQUIERE_ATENCION';
  }

  return {
    totalUsers,
    activeUsers,
    averageEnergy: Math.round(avgEnergy * 10) / 10,
    averageStress: Math.round(avgStress * 10) / 10,
    averageEmotional: Math.round(avgEmotional * 10) / 10,
    capacityDistribution: capacityDist,
    bodyStateDistribution: bodyDist,
    weeklyTrend: trend,
  };
}

// Etiquetas para mostrar en UI
export const ALERT_TYPE_LABELS = {
  LOW_ENERGY: 'Energía baja sostenida',
  HIGH_STRESS: 'Estrés elevado sostenido',
  BODY_DISCOMFORT: 'Malestar corporal persistente',
  LOW_EMOTIONAL: 'Estado emocional bajo',
};

export const ALERT_STATUS_LABELS = {
  ACTIVE: 'Activa',
  ACKNOWLEDGED: 'Vista',
  RESOLVED: 'Resuelta',
};
