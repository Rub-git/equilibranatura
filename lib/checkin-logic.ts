// Lógica adaptativa para el check-in diario de regulación
// IMPORTANTE: El check-in NO evalúa cumplimiento de fase.
// Solo regula el mensaje del día según cómo se siente el usuario.

export type BodyState = 'LIGERO' | 'CARGADO' | 'DOLOR' | 'INFLAMACION';
export type CapacityLevel = 'BAJA' | 'MEDIA' | 'BUENA';
export type PhaseType = 'RESET' | 'NUTRIR' | 'ACTIVAR' | 'SOSTENER';

interface CheckInData {
  energyLevel: number; // 1-5
  stressLevel: number; // 1-5
  bodyState: BodyState;
  emotionalState: number; // 1-5
  currentPhase?: PhaseType; // Opcional, para contextualizar mensajes
}

interface CheckInResult {
  capacityLevel: CapacityLevel;
  regulatorMessage: string;
  suggestion: string;
  phaseContextMessage?: string; // Mensaje contextual de fase (no evaluativo)
}

// Mensajes reguladores por nivel de capacidad
const REGULATOR_MESSAGES = {
  BAJA: [
    "Hoy tu cuerpo te está pidiendo pausa. Eso no es retroceder, es escuchar. El proceso sigue activo cuando descansas conscientemente.",
    "Los días de baja energía son parte natural del proceso. Tu sistema está trabajando aunque no lo sientas. Hoy es un día para cuidarte.",
    "Reconocer que hoy necesitas ir más lento es un acto de sabiduría, no de debilidad. El programa se adapta a ti, no al revés.",
    "Tu cuerpo sabe lo que necesita. Hoy te está pidiendo gentileza. Eso está bien. No hay nada que forzar.",
    "Estás operando en modo regulación hoy. Esto significa que tu prioridad es mantener el equilibrio, no avanzar. Eso también es progreso."
  ],
  MEDIA: [
    "Hoy tienes recursos disponibles pero sin necesidad de exigirte. Puedes avanzar a tu ritmo, sin prisa ni presión.",
    "Tu energía está en un punto intermedio. Es un buen día para mantener lo esencial y observar cómo te sientes.",
    "Tienes capacidad para moverte hoy, pero recuerda que no hace falta hacer todo. Elige una cosa y hazla con presencia.",
    "Estás en un día de capacidad media. Puedes fluir con lo que surja sin forzar resultados.",
    "Hoy puedes dar algunos pasos, pero escucha si tu cuerpo pide ajustar. La flexibilidad es parte del proceso."
  ],
  BUENA: [
    "Hoy sientes más recursos disponibles. Aprovecha esta energía con gratitud, pero sin sentir que debes 'compensar' otros días.",
    "Tu capacidad hoy es buena. Disfruta de esta sensación y recuerda que los días buenos y los días difíciles son igualmente válidos.",
    "Tienes energía disponible hoy. Úsala para nutrirte, no para agotarte. El objetivo nunca es rendir al máximo.",
    "Es un buen día. Puedes hacer lo que sientas, con la confianza de que mañana puede ser diferente y eso está bien.",
    "Hoy fluyes con más facilidad. Celebra esta sensación sin apegarte a ella. El proceso tiene su propio ritmo."
  ]
};

// Sugerencias mínimas viables por nivel de capacidad
const SUGGESTIONS = {
  BAJA: [
    "Hidratación consciente: un vaso de agua tibia con calma, sintiendo cómo nutre tu cuerpo.",
    "Tres respiraciones profundas antes de cualquier actividad. Solo tres.",
    "Comida simple y reconfortante. No es momento de experimentos ni restricciones.",
    "Si puedes, 10 minutos de descanso con los ojos cerrados. No para dormir, solo para pausar.",
    "Un momento de quietud. Puede ser sentarte junto a una ventana o cerrar los ojos donde estés."
  ],
  MEDIA: [
    "Una caminata corta si el cuerpo lo pide, sin objetivo de distancia ni tiempo.",
    "Prepara una comida nutritiva con atención plena. El proceso de cocinar también nutre.",
    "Dedica 5 minutos a estiramientos suaves. Tu cuerpo te lo agradecerá.",
    "Hidratación regular a lo largo del día. Mantén agua cerca.",
    "Un momento de conexión contigo: pregúntate qué necesitas realmente hoy."
  ],
  BUENA: [
    "Movimiento que disfrutes: bailar, caminar, estirarte. Lo que tu cuerpo elija.",
    "Experimenta con una receta nueva que te nutra y te de placer.",
    "Aprovecha para organizar algo que te dará calma los próximos días.",
    "Conecta con alguien que te haga sentir bien. Las relaciones también nutren.",
    "Haz algo que te genere satisfacción, sin convertirlo en obligación."
  ]
};

// Calcula el nivel de capacidad basado en las respuestas
export function calculateCapacityLevel(data: CheckInData): CapacityLevel {
  const { energyLevel, stressLevel, bodyState, emotionalState } = data;
  
  // Invertir el estrés (5 = mucho estrés = malo, 1 = poco estrés = bueno)
  const stressScore = 6 - stressLevel;
  
  // Puntaje del estado corporal
  const bodyScore = {
    'LIGERO': 5,
    'CARGADO': 3,
    'DOLOR': 1,
    'INFLAMACION': 1
  }[bodyState];
  
  // Calcular puntaje total (máximo 20)
  const totalScore = energyLevel + stressScore + bodyScore + emotionalState;
  
  // Clasificar
  if (totalScore <= 10) {
    return 'BAJA';
  } else if (totalScore <= 15) {
    return 'MEDIA';
  } else {
    return 'BUENA';
  }
}

// Obtiene un mensaje aleatorio del array
function getRandomMessage(messages: string[]): string {
  return messages[Math.floor(Math.random() * messages.length)];
}

// Mensajes contextuales por fase según capacidad (NO evaluativos, solo de acompañamiento)
const PHASE_CONTEXT_MESSAGES: Record<PhaseType, Record<CapacityLevel, string[]>> = {
  RESET: {
    BAJA: [
      "Hoy sostener es suficiente. El reset también se hace descansando.",
      "Un día tranquilo también prepara el terreno.",
      "Tu cuerpo está haciendo su trabajo interno. Déjalo ser."
    ],
    MEDIA: [
      "Hoy puedes hacer lo mínimo de tu reset. Eso ya es avanzar.",
      "El terreno se prepara poco a poco. Sin prisa.",
      "Cada pequeño gesto cuenta en la preparación."
    ],
    BUENA: [
      "Hay energía para profundizar en tu reset. Hazlo con gentileza.",
      "Buen día para darle algo más de atención a tu preparación.",
      "El terreno está receptivo hoy. Aprovéchalo suavemente."
    ]
  },
  NUTRIR: {
    BAJA: [
      "Hoy nutrirte es simplemente comer con calma. Nada más.",
      "Nutrición mínima hoy. Tu cuerpo lo entiende.",
      "Un vaso de agua, comida simple. Eso ya es nutrirte."
    ],
    MEDIA: [
      "Puedes incluir algo nutritivo hoy. Sin presión de perfección.",
      "Tu cuerpo está abierto a recibir nutrientes. Dale lo que puedas.",
      "Hoy puedes nutrir un poco más profundo si lo sientes."
    ],
    BUENA: [
      "Buen día para explorar opciones que nutran más profundamente.",
      "Tu cuerpo está listo para recibir. Nutre con intención.",
      "La energía acompaña hoy. Úsala para nutrirte bien."
    ]
  },
  ACTIVAR: {
    BAJA: [
      "Hoy activar puede ser solo estirar 2 minutos. Es suficiente.",
      "Movimiento suave, muy suave. O ninguno si el cuerpo dice no.",
      "Descansar también es parte de la activación. El cuerpo sabe."
    ],
    MEDIA: [
      "Un poco de movimiento si el cuerpo lo pide. Escúchalo.",
      "Hay espacio para algo de activación hoy. Sin exigir.",
      "El cuerpo puede moverse con suavidad hoy."
    ],
    BUENA: [
      "Tu cuerpo tiene energía para moverse. Disfrútalo.",
      "Buen día para la activación que elijas. Con placer, no obligación.",
      "Hay energía disponible. Muévete de la forma que te haga bien."
    ]
  },
  SOSTENER: {
    BAJA: [
      "Sostener no significa hacer todo. Hoy mantén lo esencial.",
      "El equilibrio también se sostiene con descanso.",
      "Días así también son parte del sostener. Está bien."
    ],
    MEDIA: [
      "Mantén tu equilibrio sin exigirte. Fluye con el día.",
      "Sostener es adaptarse. Hoy fluye con lo que hay.",
      "El equilibrio se mantiene con constancia, no intensidad."
    ],
    BUENA: [
      "Día para disfrutar tu equilibrio y nutrirlo con lo que te hace bien.",
      "Tu sistema está en un buen momento. Celebra y cuida este equilibrio.",
      "Buen día para profundizar en lo que ya has integrado."
    ]
  }
};

// Genera el resultado completo del check-in
export function generateCheckInResult(data: CheckInData): CheckInResult {
  const capacityLevel = calculateCapacityLevel(data);
  
  const result: CheckInResult = {
    capacityLevel,
    regulatorMessage: getRandomMessage(REGULATOR_MESSAGES[capacityLevel]),
    suggestion: getRandomMessage(SUGGESTIONS[capacityLevel])
  };
  
  // Si hay fase, añadir mensaje contextual (no evaluativo)
  if (data.currentPhase) {
    const phaseMessages = PHASE_CONTEXT_MESSAGES[data.currentPhase]?.[capacityLevel];
    if (phaseMessages) {
      result.phaseContextMessage = getRandomMessage(phaseMessages);
    }
  }
  
  return result;
}

// Obtiene un mensaje contextual de fase para mostrar independientemente
export function getPhaseContextMessage(phase: PhaseType, capacityLevel: CapacityLevel): string {
  const messages = PHASE_CONTEXT_MESSAGES[phase]?.[capacityLevel];
  return messages ? getRandomMessage(messages) : '';
}

// Analiza patrones en el historial de check-ins (para admin)
export function analyzePatterns(checkIns: Array<{
  checkInDate: Date;
  energyLevel: number;
  stressLevel: number;
  bodyState: string;
  emotionalState: number;
  capacityLevel: string;
}>) {
  if (checkIns.length === 0) {
    return {
      totalCheckIns: 0,
      avgEnergy: 0,
      avgStress: 0,
      avgEmotional: 0,
      capacityDistribution: { BAJA: 0, MEDIA: 0, BUENA: 0 },
      bodyStateDistribution: { LIGERO: 0, CARGADO: 0, DOLOR: 0, INFLAMACION: 0 },
      trend: 'ESTABLE' as const,
      consistency: 0
    };
  }
  
  const totalCheckIns = checkIns.length;
  
  // Promedios
  const avgEnergy = checkIns.reduce((sum, c) => sum + c.energyLevel, 0) / totalCheckIns;
  const avgStress = checkIns.reduce((sum, c) => sum + c.stressLevel, 0) / totalCheckIns;
  const avgEmotional = checkIns.reduce((sum, c) => sum + c.emotionalState, 0) / totalCheckIns;
  
  // Distribución de capacidad
  const capacityDistribution = {
    BAJA: checkIns.filter(c => c.capacityLevel === 'BAJA').length,
    MEDIA: checkIns.filter(c => c.capacityLevel === 'MEDIA').length,
    BUENA: checkIns.filter(c => c.capacityLevel === 'BUENA').length
  };
  
  // Distribución de estado corporal
  const bodyStateDistribution = {
    LIGERO: checkIns.filter(c => c.bodyState === 'LIGERO').length,
    CARGADO: checkIns.filter(c => c.bodyState === 'CARGADO').length,
    DOLOR: checkIns.filter(c => c.bodyState === 'DOLOR').length,
    INFLAMACION: checkIns.filter(c => c.bodyState === 'INFLAMACION').length
  };
  
  // Tendencia (comparar primera mitad con segunda mitad)
  let trend: 'MEJORANDO' | 'ESTABLE' | 'REQUIERE_ATENCION' = 'ESTABLE';
  if (totalCheckIns >= 4) {
    const midpoint = Math.floor(totalCheckIns / 2);
    const firstHalf = checkIns.slice(0, midpoint);
    const secondHalf = checkIns.slice(midpoint);
    
    const firstAvg = firstHalf.reduce((sum, c) => sum + c.energyLevel + c.emotionalState, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, c) => sum + c.energyLevel + c.emotionalState, 0) / secondHalf.length;
    
    if (secondAvg > firstAvg + 1) {
      trend = 'MEJORANDO';
    } else if (secondAvg < firstAvg - 1) {
      trend = 'REQUIERE_ATENCION';
    }
  }
  
  // Consistencia (porcentaje de días con check-in en los últimos 7 días)
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const recentCheckIns = checkIns.filter(c => new Date(c.checkInDate) >= sevenDaysAgo).length;
  const consistency = Math.round((recentCheckIns / 7) * 100);
  
  return {
    totalCheckIns,
    avgEnergy: Math.round(avgEnergy * 10) / 10,
    avgStress: Math.round(avgStress * 10) / 10,
    avgEmotional: Math.round(avgEmotional * 10) / 10,
    capacityDistribution,
    bodyStateDistribution,
    trend,
    consistency
  };
}
