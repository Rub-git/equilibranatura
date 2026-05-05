// ============================================================================
// EQUILIBRANATURA - Configuración Central
// ============================================================================
// 
// Este archivo centraliza la configuración del sistema y sus módulos.
// El núcleo del sistema (check-in, diario, dashboard, niveles de acompañamiento)
// es compartido por todos los módulos. Cada módulo define sus propias fases,
// entregables y mensajes específicos.
//
// ARQUITECTURA MULTIMODULAR:
// - Núcleo compartido: check-in diario, diario guiado, dashboard, niveles
// - Módulos independientes: cada uno con sus 4 fases y entregables
// - Herramientas de apoyo: hierbas, homeopatía, suplementos, terapias alternativas
// - Replicable a: inflamación crónica, autoinmunidad, oncológico, fatiga crónica
//
// REGLAS FUNDAMENTALES (APLICAN A TODOS LOS MÓDULOS):
// 1. Las fases NO son un sistema de cumplimiento - sin retraso, fallo ni penalización
// 2. Cada fase tiene dos niveles: "Mínimo suficiente" y "Óptimo"
// 3. El progreso se basa en señales internas, no métricas externas
// 4. Se puede retroceder sin penalización - es parte del modelo
// 5. Lenguaje no punitivo, enfocado en regulación y escucha corporal
// 6. El check-in NO evalúa cumplimiento de fase, solo regula el mensaje del día
// 7. La Fase 4 no "termina" - es integración continua
// 8. Las herramientas de apoyo son OPCIONALES y complementarias, nunca obligatorias
// ============================================================================

export interface PhaseLevel {
  id: 'minimum' | 'optimal';
  name: string;
  description: string;
  recommendations: readonly string[];
}

export interface PhaseDeliverable {
  id: string;
  type: 'pdf' | 'audio' | 'video' | 'checklist' | 'visual';
  title: string;
  description: string;
  resourceKey?: string; // Clave para vincular con Resource en BD
}

// ============================================================================
// HERRAMIENTAS DE APOYO (Hierbas · Homeopatía · Suplementos · Terapias)
// ============================================================================
// 
// REGLAS OBLIGATORIAS DE IMPLEMENTACIÓN:
// 1. Estas herramientas se presentan siempre como APOYO, no como eje principal
// 2. Nunca deben mostrarse como checklist obligatorio
// 3. La app debe indicar: uso progresivo, elección limitada (1-2 opciones), nunca todo a la vez
// 4. Lenguaje: "menos es más", "escucha corporal", "baja intensidad si hay sobrecarga"
// 5. FASE 3 (ACTIVAR): incluir advertencias visibles de sobreestimulación
// 6. FASE 4 (SOSTENER): reducir carga y favorecer autosuficiencia
// ============================================================================

export type SupportToolCategory = 'hierbas' | 'homeopatia' | 'suplementos' | 'terapias';

export interface SupportTool {
  id: string;
  name: string;
  description: string;
  howToUse: string;
  whenToAvoid?: string;      // Contraindicaciones o momentos de evitar
  intensity: 'suave' | 'media' | 'activa'; // Para filtrar por capacidad
}

export interface PhaseSupportTools {
  hierbas: readonly SupportTool[];
  homeopatia: readonly SupportTool[];
  suplementos: readonly SupportTool[];
  terapias: readonly SupportTool[];
}

export interface PhaseToolsConfig {
  phaseId: string;
  tools: PhaseSupportTools;
  phaseMessage: string;           // Mensaje introductorio de la fase
  selectionGuidance: string;      // Guía de selección (1-2 opciones)
  warnings?: readonly string[];   // Advertencias específicas (especialmente FASE 3)
  autonomyNote?: string;          // Nota de autosuficiencia (especialmente FASE 4)
}

// ============================================================================
// BIBLIOTECA COMÚN DE TERAPIAS ALTERNATIVAS
// ============================================================================
// 
// Esta biblioteca contiene TODAS las terapias disponibles en el sistema.
// Las terapias se seleccionan según: fase activa, condición del usuario,
// capacidad del día y criterio del facilitador.
//
// ARQUITECTURA:
// - 5 TERAPIAS NÚCLEO: Representan la identidad del sistema, visibles en todas
//   las fases, con ficha completa + video corto. Tienen prioridad de selección.
// - TERAPIAS DE APOYO: El resto, solo con ficha escrita, seleccionadas por contexto.
//
// REGLAS DE USO:
// - Nunca mostrar todas las terapias a la vez (máximo 2-4 opciones visibles)
// - Lenguaje siempre opcional: "Opciones de apoyo disponibles", no "Debes hacer"
// - Sin checkboxes ni seguimiento de cumplimiento
// - Advertencias visibles en terapias sensibles (enemas, ayuno, activación intensa)
// - Las terapias núcleo tienen prioridad pero se filtran igual por capacidad
// ============================================================================

// Estructura de ficha completa (obligatoria para todas las terapias)
export interface TherapyCard {
  whatIs: string;                    // ¿Qué es? - 1-2 frases sencillas
  benefits: readonly string[];       // ¿Para qué puede ayudarte? - máx 3 bullets
  whenUseful: string;                // ¿Cuándo puede ser útil? - contextos orientativos
  whenAvoid: string;                 // ¿Cuándo NO usarla o bajar intensidad?
  howToStart: string;                // Cómo empezar (opción mínima)
  regulatorMessage: string;          // Mensaje regulador final (obligatorio)
}

export interface TherapyLibraryItem {
  id: string;
  name: string;
  intensity: 'suave' | 'media' | 'activa';
  phases: readonly ('RESET' | 'NUTRIR' | 'ACTIVAR' | 'SOSTENER')[];
  category: 'descarga' | 'soporte' | 'movimiento' | 'integracion' | 'eliminacion';
  // Ficha completa (obligatoria)
  card: TherapyCard;
  // Terapias núcleo del sistema
  isCore?: boolean;                  // true = terapia núcleo (5 principales)
  hasVideo?: boolean;                // true = tiene video corto (solo núcleo)
  // Campos adicionales
  sensitiveWarning?: string;         // Advertencia especial para terapias sensibles
  facilitatorEnabledPhases?: readonly ('RESET' | 'NUTRIR' | 'ACTIVAR' | 'SOSTENER')[];
}

// Biblioteca completa de terapias alternativas
export const THERAPY_LIBRARY: readonly TherapyLibraryItem[] = [
  // ═══════════════════════════════════════════════════════════════════════════
  // TERAPIAS NÚCLEO (CORE) - Identidad del sistema
  // ═══════════════════════════════════════════════════════════════════════════
  // Estas 5 terapias representan el corazón de EquilibraNatura.
  // - Visibles en todas las fases (con adaptación por capacidad)
  // - Tienen ficha completa + video corto
  // - Prioridad frente a otras terapias
  // ═══════════════════════════════════════════════════════════════════════════
  
  {
    id: 'th-respiracion',
    name: 'Respiración profunda',
    intensity: 'suave',
    phases: ['RESET', 'NUTRIR', 'ACTIVAR', 'SOSTENER'],
    category: 'integracion',
    isCore: true,
    hasVideo: true,
    card: {
      whatIs: 'La respiración profunda es una forma directa y sencilla de hablarle al sistema nervioso. No se trata de hacerlo perfecto, sino de permitirle al cuerpo bajar un poco el volumen.',
      benefits: [
        'Para calmar',
        'Para acompañar momentos de estrés',
        'Para ayudar al cuerpo a salir del modo de alerta'
      ],
      whenUseful: 'Es útil en cualquier fase del proceso.',
      whenAvoid: 'Si hoy no te apetece, si hoy no puedes, si hoy no es el momento… está bien. Regular también es saber cuándo no hacer.',
      howToStart: 'No necesitas contar, ni retener, ni forzar. Puedes empezar con tres respiraciones lentas. Si una respiración ya te ayuda, es suficiente.',
      regulatorMessage: 'No tienes que hacerlo perfecto. No tienes que hacerlo todo. Elige lo que hoy te resulte más amable.'
    }
  },
  {
    id: 'th-caminata',
    name: 'Caminata al aire libre',
    intensity: 'suave',
    phases: ['RESET', 'NUTRIR', 'ACTIVAR', 'SOSTENER'],
    category: 'movimiento',
    isCore: true,
    hasVideo: true,
    card: {
      whatIs: 'Caminar al aire libre es movimiento suave, no ejercicio. No es para rendir ni para cumplir, es para acompañar al cuerpo.',
      benefits: [
        'Mover la energía',
        'Mejorar la digestión',
        'Despejar la mente y regular el ánimo, sin sobrecargar'
      ],
      whenUseful: 'Cuando necesites mover energía o despejar la mente.',
      whenAvoid: 'Si hoy no te apetece, si hoy no puedes, si hoy no es el momento… está bien. Regular también es saber cuándo no hacer.',
      howToStart: 'No importa la distancia ni la velocidad. Cinco o diez minutos, a tu ritmo, ya cuentan. Si hoy es despacio, está bien.',
      regulatorMessage: 'No tienes que hacer esto todos los días. Elige lo que hoy te resulte más amable.'
    }
  },
  {
    id: 'th-bano-sol',
    name: 'Baños de sol',
    intensity: 'suave',
    phases: ['RESET', 'NUTRIR', 'ACTIVAR', 'SOSTENER'],
    category: 'soporte',
    isCore: true,
    hasVideo: true,
    card: {
      whatIs: 'Los baños de sol son una exposición breve y consciente al sol, respetando los ritmos del cuerpo.',
      benefits: [
        'Regular el estado de ánimo',
        'Regular el descanso y la energía',
        'Sincronizar el cuerpo con el día'
      ],
      whenUseful: 'Es una herramienta sencilla para sincronizar el cuerpo con el día.',
      whenAvoid: 'Si hoy no te apetece, si hoy no puedes, si hoy no es el momento… está bien. Regular también es saber cuándo no hacer.',
      howToStart: 'No necesitas mucho tiempo. Cinco minutos por la mañana o al atardecer son suficientes. Más no es mejor.',
      regulatorMessage: 'No tienes que hacer esto todos los días. Elige lo que hoy te resulte más amable.'
    }
  },
  {
    id: 'th-grounding',
    name: 'Grounding (pies descalzos)',
    intensity: 'suave',
    phases: ['RESET', 'NUTRIR', 'ACTIVAR', 'SOSTENER'],
    category: 'integracion',
    isCore: true,
    hasVideo: true,
    card: {
      whatIs: 'El grounding es el contacto directo de los pies con la tierra. Es una forma natural de descargar tensión y volver al cuerpo.',
      benefits: [
        'Para calmar',
        'Para bajar la mente',
        'Para dar sensación de estabilidad, sobre todo en momentos de sobrecarga'
      ],
      whenUseful: 'Sobre todo en momentos de sobrecarga.',
      whenAvoid: 'Si hoy no te apetece, si hoy no puedes, si hoy no es el momento… está bien. Regular también es saber cuándo no hacer.',
      howToStart: 'Dos o tres minutos descalzo sobre tierra, césped o arena ya son útiles. No necesitas hacerlo mucho tiempo.',
      regulatorMessage: 'No tienes que hacerlo perfecto. Elige lo que hoy te resulte más amable. Eso también es parte del proceso.'
    }
  },
  {
    id: 'th-ejercicio',
    name: 'Movimiento consciente',
    intensity: 'suave',
    phases: ['RESET', 'NUTRIR', 'ACTIVAR', 'SOSTENER'],
    category: 'movimiento',
    isCore: true,
    hasVideo: true,
    card: {
      whatIs: 'Movimiento consciente es moverte escuchando al cuerpo, no imponiéndole una rutina.',
      benefits: [
        'Activar sin forzar',
        'Mejorar circulación y movilidad',
        'Reconectar con el cuerpo desde el respeto'
      ],
      whenUseful: 'Cuando el cuerpo pide moverse, pero sin exigencia.',
      whenAvoid: 'Si te deja agotado, es demasiado. Si hoy no te apetece, si hoy no puedes, si hoy no es el momento… está bien.',
      howToStart: 'Caminar suave, estirarte, nadar tranquilo… Cinco o diez minutos son suficientes.',
      regulatorMessage: 'No tienes que hacer esto todos los días. No tienes que hacerlo todo. Elige lo que hoy te resulte más amable.'
    }
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // TERAPIAS DE APOYO CONTEXTUAL
  // ═══════════════════════════════════════════════════════════════════════════
  // El resto de terapias se seleccionan según fase, capacidad y contexto.
  // Solo tienen ficha escrita (sin video).
  // ═══════════════════════════════════════════════════════════════════════════

  {
    id: 'th-enemas',
    name: 'Aplicación de enemas',
    intensity: 'media',
    phases: ['RESET', 'ACTIVAR'],
    category: 'eliminacion',
    sensitiveWarning: '⚠️ No es para uso frecuente. Puede desequilibrar la flora si se abusa.',
    card: {
      whatIs: 'Los enemas son lavados intestinales con agua tibia que favorecen la eliminación de residuos acumulados cuando el tránsito está lento.',
      benefits: [
        'Puede ayudar a aliviar el estreñimiento persistente',
        'Apoya la eliminación cuando hay acumulación',
        'Favorece la sensación de ligereza digestiva'
      ],
      whenUseful: 'Solo cuando hay estreñimiento persistente que no responde a otros métodos, o como preparación guiada por un profesional.',
      whenAvoid: 'No usar de forma frecuente. Evitar con hemorroides activas, fisuras, inflamación intestinal, embarazo o post-cirugía abdominal. Siempre con supervisión.',
      howToStart: 'Solo si es realmente necesario y con guía. Agua tibia (36-37°C), posición recostada, retener pocos minutos. No forzar.',
      regulatorMessage: 'Esta terapia NO es necesaria para la mayoría. No la uses por rutina. Solo puntualmente y preferiblemente con guía profesional.'
    }
  },
  {
    id: 'th-bano-asiento-frio',
    name: 'Baños de asiento frío',
    intensity: 'media',
    phases: ['ACTIVAR', 'SOSTENER'],
    category: 'movimiento',
    card: {
      whatIs: 'Los baños de asiento frío consisten en sentarse en agua fría por breve tiempo para estimular la circulación pélvica y tonificar órganos internos.',
      benefits: [
        'Puede ayudar a activar la circulación de la zona pélvica',
        'Apoya la tonificación de órganos internos',
        'Favorece la sensación de frescura y activación suave'
      ],
      whenUseful: 'Por la mañana cuando quieras activarte suavemente, o cuando sientas pesadez en la zona baja del cuerpo.',
      whenAvoid: 'Con infección urinaria activa, menstruación dolorosa, o si tu cuerpo está muy frío. Escucha tus señales.',
      howToStart: '1 minuto en agua fresca (no helada) es suficiente para empezar. Secarte bien y abrigarte después.',
      regulatorMessage: 'No es obligatorio. Si el frío no te sienta bien, hay otras opciones. Elige lo que te resulte más amable.'
    }
  },
  {
    id: 'th-bano-oxigeno',
    name: 'Baños de oxígeno',
    intensity: 'media',
    phases: ['NUTRIR', 'ACTIVAR'],
    category: 'soporte',
    card: {
      whatIs: 'Los baños de oxígeno son inmersiones en agua con peróxido de hidrógeno diluido que favorecen la oxigenación a través de la piel.',
      benefits: [
        'Puede ayudar a mejorar la oxigenación cutánea',
        'Apoya la sensación de limpieza y frescura',
        'Favorece la relajación durante el baño'
      ],
      whenUseful: 'Cuando quieras un baño relajante con un extra de oxigenación, o cuando sientas la piel apagada o cansada.',
      whenAvoid: 'Con piel muy sensible, heridas abiertas o alergias cutáneas. Usar solo peróxido al 3% (de farmacia).',
      howToStart: '1 taza de peróxido de hidrógeno al 3% en bañera llena, 15-20 minutos. Empezar con menos cantidad.',
      regulatorMessage: 'No es obligatorio. Un baño normal también es un gesto amable hacia tu cuerpo.'
    }
  },
  {
    id: 'th-bano-pies-caliente',
    name: 'Baños de pies con agua caliente',
    intensity: 'suave',
    phases: ['RESET', 'NUTRIR', 'SOSTENER'],
    category: 'soporte',
    card: {
      whatIs: 'Los baños de pies calientes son inmersiones de los pies en agua tibia-caliente que activan la circulación, relajan y favorecen el descanso.',
      benefits: [
        'Puede ayudarte a relajar el cuerpo y prepararlo para descansar',
        'Apoya la circulación hacia las extremidades',
        'Favorece la sensación de calma antes de dormir'
      ],
      whenUseful: 'Al final del día para relajarte, cuando tengas los pies fríos, o cuando necesites un momento de calma.',
      whenAvoid: 'Con neuropatía diabética severa (no sientes bien la temperatura) o varices muy avanzadas. Agua caliente, no quemante.',
      howToStart: '10 minutos con agua calentita son suficientes. Puedes añadir un poco de sal si quieres, pero no es necesario.',
      regulatorMessage: 'No es obligatorio. Es un regalo sencillo para tus pies. Menos tiempo también está bien.'
    }
  },
  {
    id: 'th-5-ritos',
    name: 'Los 5 ritos tibetanos',
    intensity: 'activa',
    phases: ['ACTIVAR', 'SOSTENER'],
    category: 'movimiento',
    sensitiveWarning: '⚠️ Práctica activadora. No es para días de baja energía.',
    card: {
      whatIs: 'Los 5 ritos tibetanos son una secuencia de ejercicios energéticos tradicionales que activan los centros vitales del cuerpo.',
      benefits: [
        'Puede ayudar a aumentar la sensación de vitalidad',
        'Apoya la activación de la energía corporal',
        'Favorece la flexibilidad y fuerza suave'
      ],
      whenUseful: 'Por la mañana cuando tengas buena energía y quieras activarte. Solo en días de capacidad BUENA.',
      whenAvoid: 'En días de baja energía, embarazo, vértigo severo, hipertensión no controlada, o problemas de espalda agudos. No forzar nunca.',
      howToStart: '3 repeticiones de cada rito son suficientes para empezar. Aumentar muy gradualmente solo si el cuerpo responde bien.',
      regulatorMessage: 'No es obligatorio. Esta práctica es solo para días de buena energía. Si dudas, elige algo más suave.'
    }
  },
  {
    id: 'th-jugos-verdes',
    name: 'Terapia de jugos verdes',
    intensity: 'suave',
    phases: ['NUTRIR', 'ACTIVAR'],
    category: 'soporte',
    card: {
      whatIs: 'Los jugos verdes son bebidas concentradas de verduras de hoja verde que aportan nutrientes y clorofila de fácil absorción.',
      benefits: [
        'Puede ayudar a aumentar el aporte de nutrientes',
        'Apoya la alcalinización y limpieza suave',
        'Favorece la energía sin carga digestiva pesada'
      ],
      whenUseful: 'Entre comidas o en ayunas cuando quieras un aporte nutricional ligero, o cuando sientas que tu alimentación ha sido pobre.',
      whenAvoid: 'Con problemas renales (por los oxalatos de algunas verduras) o diabetes no controlada (cuidado con frutas). Empezar con poca cantidad.',
      howToStart: 'Un vaso pequeño (150ml) es suficiente. Base de pepino, apio y algo de verde. No necesitas recetas complicadas.',
      regulatorMessage: 'No es obligatorio. Un vaso pequeño ya es un gesto de nutrición. Elige lo que te apetezca hoy.'
    }
  },
  {
    id: 'th-barro',
    name: 'Terapia de barro',
    intensity: 'suave',
    phases: ['RESET', 'NUTRIR'],
    category: 'eliminacion',
    card: {
      whatIs: 'La terapia de barro consiste en aplicar cataplasmas de arcilla natural que absorben y ayudan a descargar a través de la piel.',
      benefits: [
        'Puede ayudar a descargar la zona donde se aplica',
        'Apoya la relajación durante su uso',
        'Favorece la conexión con remedios naturales tradicionales'
      ],
      whenUseful: 'Cuando sientas tensión en una zona específica, o cuando quieras probar un remedio natural tradicional para descargar.',
      whenAvoid: 'Sobre piel muy sensible, irritada o con heridas abiertas. Usar arcilla de calidad sin aditivos.',
      howToStart: 'Una aplicación pequeña en una zona (vientre, articulación) durante 15-20 minutos. Retirar con agua tibia.',
      regulatorMessage: 'No es obligatorio. Es una opción para quien le guste conectar con remedios naturales. Hay otras formas de descargar.'
    }
  },
  {
    id: 'th-ayuno',
    name: 'Ayuno intermitente',
    intensity: 'activa',
    phases: ['ACTIVAR'],
    category: 'eliminacion',
    facilitatorEnabledPhases: ['NUTRIR'],
    sensitiveWarning: '⚠️ No es para todos. Requiere supervisión. Si genera ansiedad u obsesión, suspender.',
    card: {
      whatIs: 'El ayuno intermitente consiste en establecer ventanas de alimentación que dan descanso al sistema digestivo y pueden activar procesos de limpieza celular.',
      benefits: [
        'Puede ayudar a dar descanso digestivo al cuerpo',
        'Apoya procesos naturales de limpieza celular',
        'Favorece la regulación del apetito en algunas personas'
      ],
      whenUseful: 'Solo cuando el cuerpo esté fuerte, con supervisión profesional, y cuando no genere ansiedad ni obsesión con la comida.',
      whenAvoid: 'Con historial de trastornos alimentarios, embarazo, diabetes tipo 1, fatiga adrenal severa, o si genera cualquier malestar emocional o físico.',
      howToStart: 'Si decides probarlo con supervisión: empezar con 12h (cena-desayuno) que ya hacemos naturalmente. No forzar nunca.',
      regulatorMessage: 'Esta práctica NO es necesaria ni recomendada para todos. Si no te sienta bien o genera obsesión, no es para ti. Y eso está bien.'
    }
  },
  {
    id: 'th-masaje',
    name: 'Masaje relajante',
    intensity: 'suave',
    phases: ['RESET', 'NUTRIR', 'SOSTENER'],
    category: 'soporte',
    card: {
      whatIs: 'El masaje es una manipulación suave de los tejidos blandos que ayuda a relajar, drenar y favorecer la circulación.',
      benefits: [
        'Puede ayudarte a soltar tensión muscular acumulada',
        'Apoya la circulación linfática y sanguínea',
        'Favorece la relajación profunda y el descanso'
      ],
      whenUseful: 'Cuando sientas tensión física, necesites relajarte, o como gesto de autocuidado. Puede ser profesional o automasaje.',
      whenAvoid: 'Con inflamación aguda, fiebre o riesgo de trombosis. En esos casos, consultar antes.',
      howToStart: 'Un automasaje de 5 minutos en pies, manos o cuello es suficiente. No necesitas un profesional para empezar.',
      regulatorMessage: 'No es obligatorio. Darte un masaje tú mismo en los pies ya es un acto de cuidado. Elige lo más sencillo.'
    }
  },
  {
    id: 'th-sales-epsom',
    name: 'Baño con sales de Epsom',
    intensity: 'suave',
    phases: ['RESET', 'NUTRIR'],
    category: 'soporte',
    card: {
      whatIs: 'Los baños con sales de Epsom (sulfato de magnesio) favorecen la relajación muscular profunda y permiten absorber magnesio a través de la piel.',
      benefits: [
        'Puede ayudar a relajar los músculos tensos',
        'Apoya la absorción de magnesio de forma suave',
        'Favorece el descanso y la preparación para dormir'
      ],
      whenUseful: 'Cuando tengas tensión muscular, antes de dormir, o cuando quieras un baño más reparador.',
      whenAvoid: 'Con presión arterial muy baja o deshidratación. Hidratarse bien antes y después.',
      howToStart: '1 taza de sales en bañera, 15-20 minutos. No necesitas más. Bañera no muy caliente.',
      regulatorMessage: 'No es obligatorio. Un baño normal también es relajante. Menos sales o menos tiempo también está bien.'
    }
  },
  {
    id: 'th-cepillado-seco',
    name: 'Cepillado en seco',
    intensity: 'suave',
    phases: ['ACTIVAR', 'SOSTENER'],
    category: 'movimiento',
    card: {
      whatIs: 'El cepillado en seco es una técnica de estimulación de la piel con un cepillo de cerdas naturales que activa el sistema linfático.',
      benefits: [
        'Puede ayudar a activar la circulación linfática',
        'Apoya la exfoliación suave de la piel',
        'Favorece la sensación de frescura y activación'
      ],
      whenUseful: 'Antes de la ducha, cuando quieras activar suavemente la circulación o cuando sientas la piel apagada.',
      whenAvoid: 'Sobre piel irritada, eczema activo o varices severas. Presión muy suave siempre.',
      howToStart: '2-3 minutos son suficientes. Movimientos suaves hacia el corazón, empezando por los pies.',
      regulatorMessage: 'No es obligatorio. Es una opción para quienes disfruten de esta sensación. Hay otras formas de activar la circulación.'
    }
  },
  {
    id: 'th-ducha-contraste',
    name: 'Ducha de contraste',
    intensity: 'media',
    phases: ['ACTIVAR'],
    category: 'movimiento',
    sensitiveWarning: '⚠️ Activadora del sistema nervioso. No usar en días de baja energía.',
    card: {
      whatIs: 'La ducha de contraste alterna agua caliente y fría para activar la circulación y estimular el sistema inmune.',
      benefits: [
        'Puede ayudar a activar la circulación de forma intensa',
        'Apoya la respuesta del sistema inmune',
        'Favorece la sensación de alerta y vitalidad'
      ],
      whenUseful: 'Solo en días de buena energía cuando quieras una activación más intensa. No es para todo el mundo.',
      whenAvoid: 'Con problemas cardíacos, presión muy alta o baja, embarazo, o si estás agotado. Si dudas, no la hagas.',
      howToStart: 'Terminar la ducha normal con 15-30 segundos de agua fría es suficiente para empezar.',
      regulatorMessage: 'No es obligatorio ni necesario. Es una opción solo para quienes la disfruten y tengan buena energía. Hay formas más suaves de activarse.'
    }
  },
  {
    id: 'th-sauna',
    name: 'Sauna o baño de vapor',
    intensity: 'activa',
    phases: ['ACTIVAR'],
    category: 'eliminacion',
    sensitiveWarning: '⚠️ Altamente activadora. Solo si el cuerpo está fuerte y bien hidratado.',
    card: {
      whatIs: 'La sauna o baño de vapor provoca sudoración profunda que puede favorecer la eliminación de toxinas a través de la piel.',
      benefits: [
        'Puede ayudar a la eliminación a través del sudor',
        'Apoya la relajación muscular por el calor',
        'Favorece la sensación de limpieza profunda'
      ],
      whenUseful: 'Solo cuando tengas muy buena energía, estés bien hidratado, y quieras una eliminación activa. Con mucha precaución.',
      whenAvoid: 'Con problemas cardíacos, presión baja, fatiga, deshidratación, o si no te sientes fuerte. Hidratarse abundantemente.',
      howToStart: '5-10 minutos máximo son suficientes para empezar. Salir si hay mareo. Hidratarse antes, durante y después.',
      regulatorMessage: 'Esta práctica NO es necesaria. Es solo para quienes la toleren bien. Si dudas, no la hagas. Hay formas más suaves de apoyar la eliminación.'
    }
  },
  {
    id: 'th-meditacion',
    name: 'Meditación y mindfulness',
    intensity: 'suave',
    phases: ['RESET', 'NUTRIR', 'ACTIVAR', 'SOSTENER'],
    category: 'integracion',
    card: {
      whatIs: 'La meditación y mindfulness son prácticas de presencia y calma que ayudan a regular el sistema nervioso y conectar con el momento presente.',
      benefits: [
        'Puede ayudarte a calmar la mente cuando hay mucho ruido interno',
        'Apoya la regulación del sistema nervioso',
        'Favorece la conexión contigo mismo y tus necesidades'
      ],
      whenUseful: 'Cuando sientas agitación mental, antes de dormir, al despertar, o simplemente cuando quieras una pausa consciente.',
      whenAvoid: 'Si la meditación quieta genera más ansiedad, adaptar a formas activas: caminar consciente, colorear, escuchar música.',
      howToStart: '3-5 minutos sentado o acostado, observando la respiración, son suficientes. Puede ser guiada o en silencio.',
      regulatorMessage: 'No es obligatorio. Incluso 1 minuto de pausa consciente cuenta. No hay forma incorrecta de meditar.'
    }
  },
] as const;

// Mensajes específicos para terapias sensibles
export const SENSITIVE_THERAPY_WARNINGS = {
  general: '⚠️ Algunas terapias requieren atención especial. Lee las indicaciones completas antes de probar.',
  enemas: 'Los enemas NO son para uso frecuente. Solo puntualmente y preferiblemente con guía profesional.',
  ayuno: 'El ayuno intermitente no es para todos. Observa cómo responde tu cuerpo y no fuerces.',
  activacion: 'Las terapias activadoras solo son para días de buena energía. En días de baja capacidad, elige descanso.',
} as const;

// ============================================================================
// FUNCIONES AUXILIARES PARA TERAPIAS
// ============================================================================

// Obtener solo las terapias núcleo
export function getCoreTherapies(): TherapyLibraryItem[] {
  return THERAPY_LIBRARY.filter(t => t.isCore === true) as TherapyLibraryItem[];
}

// Verificar si una terapia es núcleo
export function isCoreTherapy(therapyId: string): boolean {
  const therapy = THERAPY_LIBRARY.find(t => t.id === therapyId);
  return therapy?.isCore === true;
}

// Verificar si una terapia tiene video
export function hasTherapyVideo(therapyId: string): boolean {
  const therapy = THERAPY_LIBRARY.find(t => t.id === therapyId);
  return therapy?.hasVideo === true;
}

// Función para obtener terapias por fase y capacidad
// PRIORIZA las terapias núcleo (CORE) sobre las demás
export function getTherapiesForPhase(
  phaseId: string, 
  capacityLevel: 'BAJA' | 'MEDIA' | 'BUENA' = 'MEDIA',
  maxItems: number = 4
): TherapyLibraryItem[] {
  // Filtrar por fase
  let allTherapies = THERAPY_LIBRARY.filter(t => t.phases.includes(phaseId as any));
  
  // Filtrar por intensidad según capacidad del día
  if (capacityLevel === 'BAJA') {
    allTherapies = allTherapies.filter(t => t.intensity === 'suave');
  } else if (capacityLevel === 'MEDIA') {
    allTherapies = allTherapies.filter(t => t.intensity !== 'activa');
  }
  
  // Separar terapias núcleo y de apoyo
  const coreTherapies = allTherapies.filter(t => t.isCore === true);
  const supportTherapies = allTherapies.filter(t => t.isCore !== true);
  
  // Priorizar núcleo, completar con apoyo hasta maxItems
  const result: TherapyLibraryItem[] = [];
  
  // Primero añadir terapias núcleo (hasta maxItems)
  for (const therapy of coreTherapies) {
    if (result.length >= maxItems) break;
    result.push(therapy);
  }
  
  // Si hay espacio, añadir terapias de apoyo
  for (const therapy of supportTherapies) {
    if (result.length >= maxItems) break;
    result.push(therapy);
  }
  
  return result as TherapyLibraryItem[];
}

// Función para obtener solo terapias núcleo por fase y capacidad
export function getCoreTherapiesForPhase(
  phaseId: string, 
  capacityLevel: 'BAJA' | 'MEDIA' | 'BUENA' = 'MEDIA'
): TherapyLibraryItem[] {
  let coreTherapies = THERAPY_LIBRARY.filter(t => 
    t.isCore === true && t.phases.includes(phaseId as any)
  );
  
  // Filtrar por intensidad según capacidad
  if (capacityLevel === 'BAJA') {
    coreTherapies = coreTherapies.filter(t => t.intensity === 'suave');
  } else if (capacityLevel === 'MEDIA') {
    coreTherapies = coreTherapies.filter(t => t.intensity !== 'activa');
  }
  
  return coreTherapies as TherapyLibraryItem[];
}

// Función para verificar si una terapia es sensible
export function isSensitiveTherapy(therapyId: string): boolean {
  const therapy = THERAPY_LIBRARY.find(t => t.id === therapyId);
  return therapy?.sensitiveWarning !== undefined;
}

// Obtener una terapia por ID
export function getTherapyById(therapyId: string): TherapyLibraryItem | undefined {
  return THERAPY_LIBRARY.find(t => t.id === therapyId) as TherapyLibraryItem | undefined;
}

// MENSAJES UNIVERSALES PARA HERRAMIENTAS DE APOYO (aplican a todos los módulos)
export const SUPPORT_TOOLS_MESSAGES = {
  // Principios fundamentales
  core: {
    notRequired: 'Estas herramientas son opcionales. Tu proceso puede avanzar perfectamente sin ellas.',
    supportNotAxis: 'Las herramientas complementan tu proceso. El eje principal es la regulación natural de tu cuerpo.',
    lessIsMore: 'Menos es más. Elige 1-2 opciones máximo, no intentes hacer todo.',
    bodyListening: 'Escucha a tu cuerpo. Si algo no sienta bien, suspéndelo sin culpa.',
    progressiveUse: 'Empieza con lo más suave. Aumenta gradualmente solo si el cuerpo responde bien.',
    neverAllAtOnce: 'Nunca introduzcas varias herramientas a la vez. Una por una, con tiempo de observación.',
    noChecklist: 'Esto no es una lista de tareas. Es un menú de opciones para cuando lo necesites.',
    libraryNote: 'Hay muchas herramientas disponibles, pero no tienes que hacerlas todas ni hacerlas perfecto.',
  },
  
  // Acceso externo - TEXTO LITERAL (NO MODIFICAR)
  externalAccess: {
    title: 'Acceso externo',
    text: 'Si decides explorar este tipo de apoyo, puedes ver opciones organizadas por fase aquí.',
    linkText: 'aquí',
  },
  
  // Por intensidad del día (capacidad del check-in)
  byCapacity: {
    BAJA: 'Hoy tu cuerpo pide descanso. No es momento de añadir herramientas. Sostener lo básico es suficiente.',
    MEDIA: 'Puedes explorar una opción suave si lo sientes. Sin presión de usar nada.',
    BUENA: 'Si quieres, puedes explorar alguna herramienta. Siempre escuchando las señales de tu cuerpo.',
  },
  
  // Advertencias por fase
  phaseWarnings: {
    RESET: 'En RESET el cuerpo está descargando. Las herramientas deben ser mínimas y muy suaves.',
    NUTRIR: 'En NUTRIR priorizamos nutrientes. Las herramientas apoyan pero no reemplazan la alimentación.',
    ACTIVAR: '⚠️ ADVERTENCIA: En ACTIVAR existe riesgo de sobreestimulación. Más no es mejor. Si sientes agotamiento, nerviosismo o malestar, reduce o suspende cualquier herramienta activa.',
    SOSTENER: 'En SOSTENER reducimos dependencia de herramientas externas. El objetivo es que tu cuerpo se regule solo.',
  },
  
  // Por categoría de herramienta
  categoryIntros: {
    hierbas: 'Las hierbas son aliadas gentiles. Úsalas en infusión o tintura según tu preferencia. Evita acumular varias hierbas.',
    homeopatia: 'La homeopatía actúa de forma sutil. Una potencia baja es suficiente. No combines múltiples remedios.',
    suplementos: 'Los suplementos cubren déficits específicos. No son para tomar "por si acaso". Idealmente con guía profesional.',
    terapias: 'Las terapias alternativas complementan tu proceso. Elige la que te genere más afinidad y bienestar.',
  },
  
  // Nota de autosuficiencia (especialmente para FASE 4)
  autonomyMessages: {
    general: 'El objetivo final es que tu cuerpo se regule sin necesidad de herramientas externas constantes.',
    phase4: 'En esta fase, las herramientas son de mantenimiento ocasional, no de uso continuo. Confía en tu capacidad de autorregulación.',
    graduation: 'Si llevas tiempo sin necesitar estas herramientas, eso es una señal de que tu sistema está funcionando bien.',
  },
  
  // Sobrecarga (especialmente para FASE 3)
  overloadWarnings: {
    signs: [
      'Nerviosismo o ansiedad aumentados',
      'Dificultad para dormir',
      'Digestión alterada',
      'Dolor de cabeza',
      'Sensación de "demasiado"',
      'Irritabilidad'
    ],
    action: 'Si experimentas alguno de estos síntomas, suspende las herramientas activas y vuelve a lo más básico. No es un fallo, es escucha corporal.',
    reminder: 'Activar el sistema es diferente a sobreestimularlo. El equilibrio está en la suavidad, no en la intensidad.',
  }
};

// ============================================================================
// HERRAMIENTAS POR FASE - CONTROL DE PESO
// ============================================================================

export const SUPPORT_TOOLS_CONTROL_PESO: Record<string, PhaseToolsConfig> = {
  RESET: {
    phaseId: 'RESET',
    phaseMessage: 'En RESET, las herramientas ayudan a preparar el terreno. Son opcionales y deben ser muy suaves.',
    selectionGuidance: 'Elige máximo 1-2 opciones. Si estás en un día de baja energía, no uses ninguna.',
    tools: {
      hierbas: [
        { id: 'h-reset-1', name: 'Infusión de diente de león', description: 'Apoya la función hepática suavemente', howToUse: '1 taza al día, preferiblemente por la mañana', whenToAvoid: 'Si tienes cálculos biliares o alergia a compuestas', intensity: 'suave' },
        { id: 'h-reset-2', name: 'Infusión de menta', description: 'Calma digestiva y sensación de ligereza', howToUse: '1-2 tazas al día, después de las comidas', intensity: 'suave' },
        { id: 'h-reset-3', name: 'Infusión de jengibre', description: 'Activa suavemente la digestión', howToUse: '1 taza al día, puede ser con limón', whenToAvoid: 'Si tienes acidez o gastritis activa', intensity: 'suave' },
      ],
      homeopatia: [
        { id: 'hom-reset-1', name: 'Nux vomica 30CH', description: 'Para sensación de pesadez digestiva y excesos', howToUse: '3 glóbulos por la noche, máximo 3 días seguidos', intensity: 'suave' },
        { id: 'hom-reset-2', name: 'Lycopodium 30CH', description: 'Para hinchazón abdominal y gases', howToUse: '3 glóbulos antes de la cena', intensity: 'suave' },
      ],
      suplementos: [
        { id: 's-reset-1', name: 'Magnesio citrato', description: 'Apoya la relajación y función intestinal', howToUse: '200-300mg por la noche', whenToAvoid: 'Si tienes diarrea frecuente', intensity: 'suave' },
        { id: 's-reset-2', name: 'Probióticos básicos', description: 'Apoyan la flora intestinal durante la descarga', howToUse: 'Según indicación del producto, con el estómago vacío', intensity: 'suave' },
      ],
      terapias: [
        { id: 't-reset-1', name: 'Baño tibio con sales de Epsom', description: 'Relajación muscular y descarga a través de la piel', howToUse: '20 minutos, 1-2 veces por semana', whenToAvoid: 'Si tienes la presión muy baja', intensity: 'suave' },
        { id: 't-reset-2', name: 'Respiración diafragmática', description: 'Activa el sistema nervioso parasimpático', howToUse: '5 minutos, 2-3 veces al día', intensity: 'suave' },
        { id: 't-reset-3', name: 'Baños de pies con agua caliente', description: 'Activan la circulación y favorecen el descanso', howToUse: '15-20 minutos con agua caliente y sal marina', intensity: 'suave' },
        { id: 't-reset-4', name: 'Caminata al aire libre', description: 'Movimiento suave que oxigena y regula el ánimo', howToUse: '20-30 minutos, ritmo cómodo', intensity: 'suave' },
        { id: 't-reset-5', name: 'Grounding (pies descalzos)', description: 'Contacto con la tierra para descarga y reconexión', howToUse: '15-20 minutos sobre tierra o hierba', intensity: 'suave' },
      ],
    },
  },
  
  NUTRIR: {
    phaseId: 'NUTRIR',
    phaseMessage: 'En NUTRIR, las herramientas apoyan la restauración celular. La alimentación sigue siendo el eje principal.',
    selectionGuidance: 'Elige 1-2 opciones que complementen tu alimentación. No sustituyen los nutrientes de la comida real.',
    tools: {
      hierbas: [
        { id: 'h-nutrir-1', name: 'Ortiga en infusión', description: 'Rica en minerales, remineralizante natural', howToUse: '1-2 tazas al día', intensity: 'suave' },
        { id: 'h-nutrir-2', name: 'Cúrcuma con pimienta', description: 'Antiinflamatoria, apoya la digestión de grasas', howToUse: 'En comidas o como infusión (siempre con pimienta negra)', whenToAvoid: 'Si tomas anticoagulantes', intensity: 'suave' },
        { id: 'h-nutrir-3', name: 'Manzanilla', description: 'Calma digestiva, facilita la absorción', howToUse: 'Después de las comidas', intensity: 'suave' },
      ],
      homeopatia: [
        { id: 'hom-nutrir-1', name: 'Calcarea carbonica 30CH', description: 'Apoya la asimilación de nutrientes', howToUse: '3 glóbulos 1-2 veces por semana', intensity: 'suave' },
        { id: 'hom-nutrir-2', name: 'China 30CH', description: 'Para debilidad y pérdida de líquidos/nutrientes', howToUse: '3 glóbulos cuando hay agotamiento', intensity: 'suave' },
      ],
      suplementos: [
        { id: 's-nutrir-1', name: 'Omega-3 (aceite de pescado o algas)', description: 'Antiinflamatorio, apoya función celular', howToUse: '1000-2000mg al día con comida', whenToAvoid: 'Si tomas anticoagulantes consulta antes', intensity: 'suave' },
        { id: 's-nutrir-2', name: 'Vitamina D3', description: 'Esencial para múltiples funciones', howToUse: 'Según déficit, idealmente con análisis previo', intensity: 'suave' },
        { id: 's-nutrir-3', name: 'Complejo B', description: 'Apoya el metabolismo energético', howToUse: 'Con el desayuno', intensity: 'suave' },
      ],
      terapias: [
        { id: 't-nutrir-1', name: 'Masaje abdominal suave', description: 'Estimula la digestión y circulación', howToUse: '5 minutos, movimientos circulares suaves', intensity: 'suave' },
        { id: 't-nutrir-2', name: 'Baños de sol', description: 'Síntesis de vitamina D, regula ritmo circadiano', howToUse: '15-20 minutos por la mañana, brazos y piernas expuestos', intensity: 'suave' },
        { id: 't-nutrir-3', name: 'Terapia de jugos verdes', description: 'Aporte concentrado de nutrientes y clorofila', howToUse: '1 vaso en ayunas, base de verduras de hoja verde', intensity: 'suave' },
        { id: 't-nutrir-4', name: 'Terapia de barro', description: 'Cataplasmas de arcilla que absorben y descargan', howToUse: 'Aplicar en zona elegida, dejar secar 20-40 min', intensity: 'suave' },
        { id: 't-nutrir-5', name: 'Caminata al aire libre', description: 'Movimiento que oxigena y conecta con naturaleza', howToUse: '20-45 minutos, ritmo cómodo', intensity: 'suave' },
      ],
    },
  },
  
  ACTIVAR: {
    phaseId: 'ACTIVAR',
    phaseMessage: 'En ACTIVAR, las herramientas pueden apoyar el metabolismo. PERO: más activación no significa más salud.',
    selectionGuidance: 'Máximo 1-2 opciones. Si ya te sientes activado/a con alimentación y movimiento, no necesitas nada más.',
    warnings: [
      '⚠️ RIESGO DE SOBREESTIMULACIÓN: Las herramientas de esta fase pueden ser demasiado si tu sistema ya está activo.',
      'Señales de que debes parar: nerviosismo, insomnio, palpitaciones, irritabilidad, agotamiento.',
      'Si experimentas cualquier señal de sobrecarga, suspende las herramientas y vuelve a lo básico.',
      'Más intensidad NO es mejor. La regulación viene de la constancia suave, no del esfuerzo.',
    ],
    tools: {
      hierbas: [
        { id: 'h-activar-1', name: 'Té verde (matcha suave)', description: 'Termogénico suave, aporta antioxidantes', howToUse: '1 taza por la mañana, nunca después de las 14h', whenToAvoid: 'Si eres sensible a la cafeína o tienes ansiedad', intensity: 'media' },
        { id: 'h-activar-2', name: 'Canela', description: 'Apoya la regulación de glucosa', howToUse: 'Espolvorear en comidas o infusión', whenToAvoid: 'En exceso puede irritar', intensity: 'suave' },
        { id: 'h-activar-3', name: 'Cayena (pizca)', description: 'Termogénico, activa circulación', howToUse: 'Pizca muy pequeña en comidas', whenToAvoid: 'Si tienes gastritis, reflujo o hemorroides', intensity: 'activa' },
      ],
      homeopatia: [
        { id: 'hom-activar-1', name: 'Thyroidinum 30CH', description: 'Estimula suavemente el metabolismo', howToUse: '3 glóbulos 1-2 veces por semana máximo', whenToAvoid: 'Si tienes hipertiroidismo', intensity: 'media' },
        { id: 'hom-activar-2', name: 'Graphites 30CH', description: 'Para metabolismo lento con tendencia al estreñimiento', howToUse: '3 glóbulos por la mañana', intensity: 'suave' },
      ],
      suplementos: [
        { id: 's-activar-1', name: 'L-Carnitina', description: 'Apoya el uso de grasas como energía', howToUse: '500mg antes de actividad física', whenToAvoid: 'Si tienes problemas de tiroides sin control', intensity: 'media' },
        { id: 's-activar-2', name: 'CLA (Ácido linoleico conjugado)', description: 'Puede apoyar la composición corporal', howToUse: 'Con las comidas principales', intensity: 'media' },
        { id: 's-activar-3', name: 'Coenzima Q10', description: 'Apoya la producción de energía celular', howToUse: '100mg con comida', intensity: 'suave' },
      ],
      terapias: [
        { id: 't-activar-1', name: 'Cepillado en seco', description: 'Activa circulación linfática', howToUse: '5 minutos antes de la ducha, siempre hacia el corazón', intensity: 'suave' },
        { id: 't-activar-2', name: 'Ducha de contraste', description: 'Activa circulación y metabolismo', howToUse: 'Alternar agua tibia/fría, terminar en frío', whenToAvoid: 'Si tienes problemas cardíacos o presión muy alta/baja. ⚠️ Activadora del sistema nervioso.', intensity: 'media' },
        { id: 't-activar-3', name: 'Sauna o baño de vapor', description: 'Eliminación a través del sudor', howToUse: '10-15 minutos máximo, con hidratación abundante', whenToAvoid: 'Si te sientes agotado, presión baja o problemas cardíacos. ⚠️ Altamente activadora.', intensity: 'activa' },
        { id: 't-activar-4', name: 'Baños de asiento frío', description: 'Tonifica órganos y estimula circulación pélvica', howToUse: '1-3 minutos, agua fría (no helada)', whenToAvoid: 'Infección urinaria, menstruación dolorosa', intensity: 'media' },
        { id: 't-activar-5', name: 'Movimiento consciente', description: 'Movimiento que respeta tu cuerpo: caminar, nadar, yoga. La intensidad la dicta tu capacidad.', howToUse: 'Prioriza intensidad suave-moderada (poder conversar). 20-45 min. Alta intensidad solo con energía sostenida.', whenToAvoid: 'Fatiga o días de baja capacidad. Alta intensidad NO es objetivo.', intensity: 'media' },
        { id: 't-activar-6', name: 'Los 5 ritos tibetanos', description: 'Secuencia energética que activa centros vitales', howToUse: 'Empezar con 3-5 repeticiones, aumentar gradualmente', whenToAvoid: 'Embarazo, vértigo, hipertensión. ⚠️ Solo días de buena energía.', intensity: 'activa' },
        { id: 't-activar-7', name: 'Ayuno intermitente', description: 'Descanso digestivo que activa autofagia', howToUse: 'Empezar 12h, avanzar a 14-16h gradualmente', whenToAvoid: 'Historial de TCA, embarazo, diabetes tipo 1. ⚠️ REQUIERE SUPERVISIÓN. Si genera ansiedad u obsesión, suspender.', intensity: 'activa' },
      ],
    },
  },
  
  SOSTENER: {
    phaseId: 'SOSTENER',
    phaseMessage: 'En SOSTENER, reducimos la dependencia de herramientas. Tu cuerpo ya sabe regularse.',
    selectionGuidance: 'Usa herramientas solo ocasionalmente, cuando sientas que necesitas apoyo puntual. El objetivo es la autosuficiencia.',
    autonomyNote: '🌱 Esta fase celebra tu capacidad de autorregulación. Las herramientas son para momentos específicos, no para uso continuo. Confía en tu cuerpo.',
    tools: {
      hierbas: [
        { id: 'h-sostener-1', name: 'Infusión digestiva ocasional', description: 'Para cuando hay alguna molestia puntual', howToUse: 'Según necesidad, no como rutina diaria', intensity: 'suave' },
        { id: 'h-sostener-2', name: 'Adaptógenos suaves (ashwagandha)', description: 'Apoyo en períodos de estrés', howToUse: 'Por períodos cortos (4-6 semanas), no continuo', intensity: 'suave' },
      ],
      homeopatia: [
        { id: 'hom-sostener-1', name: 'Tu constitucional', description: 'El remedio que mejor te ha funcionado', howToUse: 'Dosis espaciadas, solo cuando notes necesidad', intensity: 'suave' },
      ],
      suplementos: [
        { id: 's-sostener-1', name: 'Mantenimiento básico', description: 'Solo lo que tu cuerpo realmente necesita', howToUse: 'Revisa periódicamente si sigues necesitando suplementos', intensity: 'suave' },
        { id: 's-sostener-2', name: 'Magnesio (si hay déficit)', description: 'Para mantener función muscular y nerviosa', howToUse: 'Dosis moderada, según necesidad', intensity: 'suave' },
      ],
      terapias: [
        { id: 't-sostener-1', name: 'Meditación y mindfulness', description: 'Práctica de presencia que regula el sistema nervioso', howToUse: '5-20 minutos diarios, como herramienta de vida', intensity: 'suave' },
        { id: 't-sostener-2', name: 'Movimiento placentero', description: 'El que disfrutes, no el que "debas" hacer', howToUse: 'Regular pero flexible - caminar, nadar, yoga', intensity: 'suave' },
        { id: 't-sostener-3', name: 'Grounding (pies descalzos)', description: 'Reconexión con la tierra cuando lo necesites', howToUse: '15-30 minutos ocasionalmente', intensity: 'suave' },
        { id: 't-sostener-4', name: 'Respiración profunda', description: 'Regulación del sistema nervioso en momentos de estrés', howToUse: '5-10 minutos cuando lo necesites', intensity: 'suave' },
        { id: 't-sostener-5', name: 'Baños de sol', description: 'Mantenimiento de vitamina D y ritmo circadiano', howToUse: '15-20 minutos, como parte de la vida diaria', intensity: 'suave' },
        { id: 't-sostener-6', name: 'Masaje relajante', description: 'Autocuidado ocasional para tensiones acumuladas', howToUse: 'Cuando el cuerpo lo pida, no como obligación', intensity: 'suave' },
      ],
    },
  },
};

// ============================================================================
// HERRAMIENTAS POR FASE - DESINTOXICACIÓN SISTÉMICA
// ============================================================================

export const SUPPORT_TOOLS_DESINTOXICACION: Record<string, PhaseToolsConfig> = {
  RESET: {
    phaseId: 'RESET',
    phaseMessage: 'En RESET preparamos el terreno para la descarga. Las herramientas deben ser gentiles con el sistema nervioso.',
    selectionGuidance: 'Máximo 1-2 opciones muy suaves. Si hay fatiga o estrés alto, mejor no añadir nada.',
    tools: {
      hierbas: [
        { id: 'h-ds-reset-1', name: 'Cardo mariano', description: 'Protector hepático, prepara el hígado para la descarga', howToUse: '1 taza de infusión o tintura según indicación', whenToAvoid: 'Si tienes alergia a compuestas', intensity: 'suave' },
        { id: 'h-ds-reset-2', name: 'Raíz de bardana', description: 'Depurativa suave, apoya piel y riñones', howToUse: 'Infusión 1 vez al día', intensity: 'suave' },
        { id: 'h-ds-reset-3', name: 'Menta y melisa', description: 'Calman el sistema nervioso mientras se prepara el terreno', howToUse: 'Infusión relajante por la noche', intensity: 'suave' },
      ],
      homeopatia: [
        { id: 'hom-ds-reset-1', name: 'Nux vomica 30CH', description: 'Para sobrecarga por excesos, prepara la descarga', howToUse: '3 glóbulos por la noche, 3-5 días', intensity: 'suave' },
        { id: 'hom-ds-reset-2', name: 'Chelidonium 30CH', description: 'Apoya la función hepática', howToUse: '3 glóbulos antes de dormir', intensity: 'suave' },
      ],
      suplementos: [
        { id: 's-ds-reset-1', name: 'Clorela (dosis bajas)', description: 'Quelante suave, ayuda a movilizar toxinas', howToUse: 'Empezar con 500mg, aumentar gradualmente', whenToAvoid: 'Si hay sensibilidad extrema, empezar con menos', intensity: 'suave' },
        { id: 's-ds-reset-2', name: 'Carbón activado', description: 'Absorbe toxinas en el intestino', howToUse: 'Lejos de comidas y medicamentos, ocasionalmente', whenToAvoid: 'No usar continuo, puede absorber nutrientes', intensity: 'suave' },
      ],
      terapias: [
        { id: 't-ds-reset-1', name: 'Baño de sales de Epsom', description: 'Descarga a través de la piel, relajación profunda', howToUse: '20 min, 1-2 veces por semana', intensity: 'suave' },
        { id: 't-ds-reset-2', name: 'Aplicación de enemas', description: 'Limpieza intestinal para eliminar residuos acumulados', howToUse: 'Solo si hay estreñimiento persistente, no como rutina', whenToAvoid: 'Hemorroides, fisuras, inflamación intestinal. ⚠️ No es para uso frecuente. Puede desequilibrar flora si se abusa.', intensity: 'media' },
        { id: 't-ds-reset-3', name: 'Terapia de barro', description: 'Cataplasmas de arcilla que absorben toxinas', howToUse: 'Aplicar en zona elegida, dejar secar 20-40 min', intensity: 'suave' },
        { id: 't-ds-reset-4', name: 'Baños de pies calientes', description: 'Relajación y activación de circulación para favorecer descarga', howToUse: '15-20 minutos con sal marina', intensity: 'suave' },
        { id: 't-ds-reset-5', name: 'Respiración profunda', description: 'Activa sistema parasimpático durante la descarga', howToUse: '5-10 minutos, 2-3 veces al día', intensity: 'suave' },
      ],
    },
  },
  
  NUTRIR: {
    phaseId: 'NUTRIR',
    phaseMessage: 'En NUTRIR sostenemos el cuerpo mientras se limpia. Las herramientas nutren, no estimulan más descarga.',
    selectionGuidance: 'Elige herramientas nutritivas, no depurativas. El cuerpo necesita sostén para desintoxicarse bien.',
    tools: {
      hierbas: [
        { id: 'h-ds-nutrir-1', name: 'Ortiga', description: 'Remineralizante, rica en hierro y nutrientes', howToUse: '1-2 tazas al día', intensity: 'suave' },
        { id: 'h-ds-nutrir-2', name: 'Cola de caballo', description: 'Rica en sílice, apoya tejido conectivo', howToUse: '1 taza al día por períodos', whenToAvoid: 'Si hay problemas renales', intensity: 'suave' },
        { id: 'h-ds-nutrir-3', name: 'Alfalfa', description: 'Nutritiva, alcalinizante', howToUse: 'En ensaladas o como suplemento', intensity: 'suave' },
      ],
      homeopatia: [
        { id: 'hom-ds-nutrir-1', name: 'Ferrum phosphoricum 6X', description: 'Apoya la oxigenación y absorción de hierro', howToUse: '2-3 tabletas 2 veces al día', intensity: 'suave' },
        { id: 'hom-ds-nutrir-2', name: 'Calcarea phosphorica 6X', description: 'Remineralizante, apoya huesos y tejidos', howToUse: '2-3 tabletas 2 veces al día', intensity: 'suave' },
      ],
      suplementos: [
        { id: 's-ds-nutrir-1', name: 'NAC (N-acetil cisteína)', description: 'Precursor del glutatión, antioxidante maestro', howToUse: '500-600mg al día', whenToAvoid: 'Consulta si tomas medicación', intensity: 'suave' },
        { id: 's-ds-nutrir-2', name: 'Vitamina C liposomal', description: 'Apoya desintoxicación y función inmune', howToUse: '1000mg al día dividido', intensity: 'suave' },
        { id: 's-ds-nutrir-3', name: 'Glutatión liposomal', description: 'Antioxidante maestro para desintoxicación', howToUse: 'Según producto, con el estómago vacío', intensity: 'media' },
      ],
      terapias: [
        { id: 't-ds-nutrir-1', name: 'Descanso activo', description: 'El descanso es parte de la nutrición', howToUse: 'Priorizar sueño y pausas durante el día', intensity: 'suave' },
        { id: 't-ds-nutrir-2', name: 'Grounding (pies descalzos)', description: 'Contacto con la tierra para descarga eléctrica y reconexión', howToUse: '15-30 minutos descalzo sobre tierra o hierba', intensity: 'suave' },
        { id: 't-ds-nutrir-3', name: 'Terapia de jugos verdes', description: 'Nutrientes concentrados para sostener el proceso', howToUse: '1 vaso en ayunas, base de verduras de hoja verde', intensity: 'suave' },
        { id: 't-ds-nutrir-4', name: 'Baños de sol', description: 'Vitamina D y regulación circadiana durante la nutrición', howToUse: '15-20 minutos en horarios seguros', intensity: 'suave' },
        { id: 't-ds-nutrir-5', name: 'Caminata al aire libre', description: 'Oxigenación suave que apoya la nutrición celular', howToUse: '20-30 minutos, ritmo cómodo', intensity: 'suave' },
      ],
    },
  },
  
  ACTIVAR: {
    phaseId: 'ACTIVAR',
    phaseMessage: 'En ACTIVAR movilizamos vías de eliminación. CUIDADO: la sobreestimulación puede empeorar los síntomas.',
    selectionGuidance: 'Máximo 1 herramienta activa. Si hay síntomas de desintoxicación fuertes, NO añadas más activación.',
    warnings: [
      '⚠️ ADVERTENCIA CRÍTICA: Más activación en desintoxicación puede causar crisis de descarga.',
      'Señales de sobreestimulación: dolor de cabeza intenso, fatiga extrema, erupciones, náuseas, irritabilidad severa.',
      'Si aparecen estos síntomas, PARA cualquier herramienta activa y vuelve a NUTRIR.',
      'La desintoxicación efectiva es LENTA y GENTIL. Forzarla es contraproducente.',
      'Si te sientes peor después de una herramienta, no era el momento. Retrocede sin culpa.',
    ],
    tools: {
      hierbas: [
        { id: 'h-ds-activar-1', name: 'Raíz de diente de león', description: 'Activa función hepática y biliar', howToUse: 'Infusión por la mañana, lejos de comidas', whenToAvoid: 'Si tienes cálculos biliares', intensity: 'media' },
        { id: 'h-ds-activar-2', name: 'Alcachofa', description: 'Estimula producción de bilis', howToUse: 'Extracto o infusión antes de comidas', whenToAvoid: 'Si hay obstrucción biliar', intensity: 'media' },
      ],
      homeopatia: [
        { id: 'hom-ds-activar-1', name: 'Berberis 30CH', description: 'Activa riñones y vías urinarias', howToUse: '3 glóbulos 1-2 veces por semana', intensity: 'media' },
        { id: 'hom-ds-activar-2', name: 'Solidago 30CH', description: 'Drenaje renal suave', howToUse: '3 glóbulos por la mañana', intensity: 'suave' },
      ],
      suplementos: [
        { id: 's-ds-activar-1', name: 'Carbón activado (puntual)', description: 'Para capturar toxinas movilizadas', howToUse: 'Lejos de comidas y suplementos', whenToAvoid: 'No usar más de 3 días seguidos', intensity: 'suave' },
        { id: 's-ds-activar-2', name: 'Zeolita', description: 'Quelante de metales pesados', howToUse: 'Según indicación, con mucha agua', whenToAvoid: 'Si hay deshidratación o problemas renales', intensity: 'media' },
      ],
      terapias: [
        { id: 't-ds-activar-1', name: 'Cepillado en seco', description: 'Activa sistema linfático para movilizar toxinas', howToUse: '5 minutos antes de ducha, hacia el corazón', intensity: 'suave' },
        { id: 't-ds-activar-2', name: 'Sauna o baño de vapor', description: 'Sudoración para eliminar toxinas liposolubles', howToUse: '15-20 minutos máximo, bien hidratado', whenToAvoid: 'Fatiga, síntomas de desintoxicación activos, presión baja. ⚠️ Altamente activadora.', intensity: 'activa' },
        { id: 't-ds-activar-3', name: 'Aplicación de enemas', description: 'Limpieza intestinal para eliminar toxinas movilizadas', howToUse: 'Ocasional, no como rutina', whenToAvoid: 'Hemorroides, fisuras. ⚠️ No es para uso frecuente.', intensity: 'media' },
        { id: 't-ds-activar-4', name: 'Ducha de contraste', description: 'Activa circulación y sistema inmune', howToUse: '30 seg caliente, 30 seg fría. Terminar en frío.', whenToAvoid: 'Problemas cardíacos, presión extrema. ⚠️ Activadora.', intensity: 'media' },
        { id: 't-ds-activar-5', name: 'Baños de oxígeno', description: 'Oxigenación cutánea para apoyar eliminación', howToUse: 'Peróxido de hidrógeno 3% diluido en bañera, 20-30 min', whenToAvoid: 'Piel muy sensible, heridas abiertas', intensity: 'media' },
        { id: 't-ds-activar-6', name: 'Movimiento consciente', description: 'Movimiento suave que activa linfa sin agotar. La intensidad la dicta tu cuerpo.', howToUse: 'Caminata, natación, estiramientos 20-30 min. Prioriza suavidad.', whenToAvoid: 'Fatiga - mejor descansar. Alta intensidad NO es objetivo en desintoxicación.', intensity: 'suave' },
      ],
    },
  },
  
  SOSTENER: {
    phaseId: 'SOSTENER',
    phaseMessage: 'En SOSTENER, tu cuerpo ha aprendido a regular la carga tóxica. Las herramientas son solo de mantenimiento ocasional.',
    selectionGuidance: 'Usa herramientas solo cuando sientas necesidad puntual. El objetivo es vivir sin dependencia de protocolos.',
    autonomyNote: '🌱 Tu sistema ahora sabe defenderse de la carga tóxica cotidiana. Confía en tu capacidad de autorregulación. Las herramientas son para momentos específicos (exposición puntual, períodos de estrés), no para uso diario.',
    tools: {
      hierbas: [
        { id: 'h-ds-sostener-1', name: 'Infusiones hepáticas ocasionales', description: 'Para después de excesos o exposiciones puntuales', howToUse: 'Cuando lo necesites, no como rutina', intensity: 'suave' },
        { id: 'h-ds-sostener-2', name: 'Adaptógenos', description: 'Para períodos de estrés (el estrés es tóxico)', howToUse: 'Por ciclos cortos cuando haya necesidad', intensity: 'suave' },
      ],
      homeopatia: [
        { id: 'hom-ds-sostener-1', name: 'Tu remedio constitucional', description: 'El que ha funcionado para ti', howToUse: 'Espaciado, solo cuando notes necesidad', intensity: 'suave' },
      ],
      suplementos: [
        { id: 's-ds-sostener-1', name: 'Antioxidantes básicos', description: 'Vitamina C, E según necesidad', howToUse: 'Períodos puntuales, no continuo', intensity: 'suave' },
        { id: 's-ds-sostener-2', name: 'Clorela/espirulina ocasional', description: 'Quelación suave de mantenimiento', howToUse: 'Ciclos cortos después de exposiciones', intensity: 'suave' },
      ],
      terapias: [
        { id: 't-ds-sostener-1', name: 'Ciclos de alimentación limpia', description: 'Un fin de semana al mes de descarga suave', howToUse: 'Mensual o según necesidad, no como obligación', intensity: 'suave' },
        { id: 't-ds-sostener-2', name: 'Contacto con naturaleza', description: 'Aire limpio, agua pura, tierra - el mejor detox', howToUse: 'Regular, como parte de la vida diaria', intensity: 'suave' },
        { id: 't-ds-sostener-3', name: 'Grounding (pies descalzos)', description: 'Descarga eléctrica y reconexión cuando lo necesites', howToUse: '15-30 minutos ocasionalmente', intensity: 'suave' },
        { id: 't-ds-sostener-4', name: 'Respiración profunda', description: 'Regulación del sistema nervioso ante exposiciones', howToUse: '5-10 minutos cuando lo necesites', intensity: 'suave' },
        { id: 't-ds-sostener-5', name: 'Meditación y mindfulness', description: 'La calma es desintoxicante', howToUse: 'Como práctica de vida, no como protocolo', intensity: 'suave' },
        { id: 't-ds-sostener-6', name: 'Baños de sol', description: 'Vitamina D y ritmo circadiano como mantenimiento', howToUse: '15-20 minutos regulares', intensity: 'suave' },
      ],
    },
  },
};

// Mapa de herramientas por módulo
export const SUPPORT_TOOLS_BY_MODULE: Record<string, Record<string, PhaseToolsConfig>> = {
  'control-peso': SUPPORT_TOOLS_CONTROL_PESO,
  'desintoxicacion-sistemica': SUPPORT_TOOLS_DESINTOXICACION,
};

export interface ModulePhase {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  gentleDescription: string;
  duration: string;
  durationNote: string;
  levels: readonly PhaseLevel[];
  signals: readonly string[]; // Señales internas que indican bienestar en esta fase
  transitionMessage: string; // Mensaje cuando el cuerpo está listo para avanzar
  stayMessage: string; // Mensaje para normalizar permanecer más tiempo
  returnMessage: string; // Mensaje para normalizar volver a esta fase
  deliverables: readonly PhaseDeliverable[]; // Entregables específicos de la fase
  checkInFocus: string; // Enfoque de los mensajes automáticos del check-in
}

export interface SystemModule {
  id: string;
  name: string;
  fullName: string;
  description: string;
  tagline: string;
  principleStatement: string; // Lo que NO es este módulo
  phases: readonly ModulePhase[];
  areas: readonly { id: string; name: string; icon: string; phase: string }[];
}

// ============================================================================
// CATÁLOGO DE MÓDULOS
// ============================================================================

export const MODULES: Record<string, SystemModule> = {
  // -------------------------------------------------------------------------
  // MÓDULO: CONTROL DE PESO
  // -------------------------------------------------------------------------
  'control-peso': {
    id: 'control-peso',
    name: 'Control de Peso',
    fullName: 'EquilibraNatura – Control de Peso',
    description: 'Acompañamiento respetuoso para encontrar tu equilibrio natural de peso',
    tagline: 'Un camino sostenible hacia tu peso natural',
    principleStatement: 'Este módulo NO es una dieta restrictiva, ni un programa de pérdida rápida de peso.',
    phases: [
      {
        id: 'RESET',
        name: 'RESET',
        subtitle: 'Preparar el terreno',
        description: 'Crear las condiciones para que el cuerpo pueda empezar a regularse',
        gentleDescription: 'Estás preparando el terreno. No hay prisa. Tu cuerpo está comenzando a escucharse.',
        duration: 'Flexible',
        durationNote: 'El tiempo que tu cuerpo necesite para sentirse más liviano',
        levels: [
          {
            id: 'minimum' as const,
            name: 'Mínimo suficiente',
            description: 'Lo esencial cuando la energía es baja. Totalmente válido y regulador.',
            recommendations: [
              'Hidratación consciente: agua tibia al despertar',
              'Reducir ultraprocesados cuando sea posible',
              'Una pausa de 3 respiraciones al día',
              'Cena ligera si el cuerpo lo pide'
            ]
          },
          {
            id: 'optimal' as const,
            name: 'Óptimo',
            description: 'Cuando hay energía y estabilidad para profundizar.',
            recommendations: [
              'Ayuno intermitente suave (12h) si se siente bien',
              'Infusiones depurativas (diente de león, alcachofa)',
              'Caminata de 15-20 minutos',
              'Cena antes de las 7pm',
              'Reducción de lácteos y harinas refinadas'
            ]
          }
        ],
        signals: [
          'Menos hinchazón abdominal',
          'Digestión más ligera',
          'Menos antojos intensos',
          'Sueño algo más reparador'
        ],
        transitionMessage: 'Tu cuerpo muestra señales de que el terreno está más preparado. Puedes explorar NUTRIR cuando lo sientas.',
        stayMessage: 'Quedarte en RESET más tiempo es perfectamente válido. Preparar bien el terreno es fundamental.',
        returnMessage: 'Volver a RESET es un acto de cuidado. A veces el cuerpo necesita volver a lo básico.',
        deliverables: [
          { id: 'reset-guide-cp', type: 'pdf', title: 'RESET – Preparar el terreno', description: 'Guía completa de la fase inicial' },
          { id: 'reset-intro-cp', type: 'video', title: 'Introducción a RESET', description: 'Video de bienvenida (5-10 min)' },
          { id: 'reset-checklist-cp', type: 'checklist', title: 'Mínimo suficiente en RESET', description: 'Lista de verificación descargable' }
        ],
        checkInFocus: 'descanso, digestión, reducción de carga'
      },
      {
        id: 'NUTRIR',
        name: 'NUTRIR',
        subtitle: 'Restaurar la función',
        description: 'Dar al cuerpo los nutrientes y el descanso que necesita para restaurarse',
        gentleDescription: 'Estás nutriendo tu sistema. Tu cuerpo está recibiendo lo que necesita para funcionar mejor.',
        duration: 'Flexible',
        durationNote: 'Hasta que sientas más energía estable y claridad',
        levels: [
          {
            id: 'minimum' as const,
            name: 'Mínimo suficiente',
            description: 'Nutrir sin exigir. Válido para días de baja energía.',
            recommendations: [
              'Incluir una verdura en cada comida principal',
              'Proteína de calidad al menos una vez al día',
              'Fruta fresca como snack',
              'Mantener hidratación regular'
            ]
          },
          {
            id: 'optimal' as const,
            name: 'Óptimo',
            description: 'Cuando puedes dedicar más atención a la nutrición.',
            recommendations: [
              'Plato equilibrado: proteína + vegetales + grasa saludable',
              'Incorporar alimentos antiinflamatorios',
              'Suplementación si es indicada (omega-3, magnesio)',
              'Preparar comidas con anticipación',
              'Reducir azúcares añadidos'
            ]
          }
        ],
        signals: [
          'Mayor energía durante el día',
          'Menos caídas de ánimo',
          'Piel con mejor aspecto',
          'Digestión más regular'
        ],
        transitionMessage: 'Tu cuerpo está mostrando signos de mejor nutrición. ACTIVAR puede ser el siguiente paso si lo sientes.',
        stayMessage: 'Nutrir bien lleva tiempo. No hay prisa por activar. El cuerpo nutrido es un cuerpo que regula.',
        returnMessage: 'Volver a NUTRIR es sabio. A veces necesitamos reforzar la base antes de seguir.',
        deliverables: [
          { id: 'nutrir-guide-cp', type: 'pdf', title: 'NUTRIR – Restaurar la función', description: 'Guía de nutrición consciente' },
          { id: 'nutrir-video-cp', type: 'video', title: 'Nutrición para regular', description: 'Video educativo (5-10 min)' },
          { id: 'nutrir-resource-cp', type: 'pdf', title: 'Alimentos que regulan', description: 'Lista de alimentos recomendados' }
        ],
        checkInFocus: 'energía, digestión, ánimo estable'
      },
      {
        id: 'ACTIVAR',
        name: 'ACTIVAR',
        subtitle: 'Estimular sin forzar',
        description: 'Despertar la capacidad natural del cuerpo de moverse y metabolizar',
        gentleDescription: 'Estás activando tu sistema con respeto. El movimiento es medicina, no castigo.',
        duration: 'Flexible',
        durationNote: 'El tiempo necesario para que el movimiento sea placentero, no una obligación',
        levels: [
          {
            id: 'minimum' as const,
            name: 'Mínimo suficiente',
            description: 'Movimiento gentil. Suficiente para mantener el sistema activo.',
            recommendations: [
              'Caminata de 10 minutos',
              'Estiramientos al despertar',
              'Subir escaleras cuando sea posible',
              'Pausas activas (levantarse cada hora)'
            ]
          },
          {
            id: 'optimal' as const,
            name: 'Óptimo',
            description: 'Cuando el cuerpo pide más movimiento y hay energía disponible.',
            recommendations: [
              'Actividad cardiovascular suave 20-30 min',
              'Ejercicios de fuerza 2-3 veces por semana',
              'Yoga o pilates',
              'Actividades que disfrutes (bailar, nadar, etc.)',
              'Exposición a luz natural por la mañana'
            ]
          }
        ],
        signals: [
          'Más resistencia física',
          'Mejor calidad de sueño',
          'Mayor claridad mental',
          'Sensación de vitalidad'
        ],
        transitionMessage: 'Tu cuerpo está respondiendo al movimiento. SOSTENER te espera cuando sientas estabilidad.',
        stayMessage: 'Mantener la activación requiere constancia, no intensidad. Quédate aquí el tiempo necesario.',
        returnMessage: 'Volver a ACTIVAR después de una pausa es normal. El cuerpo a veces necesita descansar y retomar.',
        deliverables: [
          { id: 'activar-guide-cp', type: 'pdf', title: 'ACTIVAR – Estimular sin forzar', description: 'Guía de activación física' },
          { id: 'activar-video-cp', type: 'video', title: 'Movimiento consciente', description: 'Video de ejercicios suaves' },
          { id: 'activar-checklist-cp', type: 'checklist', title: 'Rutinas de activación', description: 'Opciones de movimiento por nivel' }
        ],
        checkInFocus: 'energía física, sueño, vitalidad'
      },
      {
        id: 'SOSTENER',
        name: 'SOSTENER',
        subtitle: 'Estabilizar e integrar',
        description: 'Mantener el equilibrio encontrado y vivir desde la autorregulación',
        gentleDescription: 'Estás integrando todo lo aprendido. Esta fase no termina porque la regulación es continua.',
        duration: 'Continuo',
        durationNote: 'Esta fase no tiene fin. Es donde vives tu equilibrio.',
        levels: [
          {
            id: 'minimum' as const,
            name: 'Mínimo suficiente',
            description: 'Mantener lo esencial. Sostenible incluso en días difíciles.',
            recommendations: [
              'Mantener hidratación',
              'Comidas regulares sin saltear',
              'Algún movimiento diario (aunque sea breve)',
              'Check-in diario para escucharte'
            ]
          },
          {
            id: 'optimal' as const,
            name: 'Óptimo',
            description: 'Cuando hay recursos para profundizar en el equilibrio.',
            recommendations: [
              'Mantener rutinas de alimentación consciente',
              'Actividad física regular variada',
              'Gestión activa del estrés',
              'Sueño reparador como prioridad',
              'Conexión social nutritiva'
            ]
          }
        ],
        signals: [
          'Peso estable sin esfuerzo',
          'Energía consistente',
          'Capacidad de autorregulación',
          'Menor reactividad al estrés',
          'Relación sana con la comida'
        ],
        transitionMessage: 'No hay fase siguiente. SOSTENER es donde integras todo y vives tu equilibrio.',
        stayMessage: 'Esta es tu fase de vida. No hay meta que alcanzar, solo equilibrio que mantener.',
        returnMessage: 'Nunca se "sale" de SOSTENER. A veces se visitan fases anteriores para reforzar.',
        deliverables: [
          { id: 'sostener-guide-cp', type: 'pdf', title: 'SOSTENER – Integrar para siempre', description: 'Guía de mantenimiento' },
          { id: 'sostener-video-cp', type: 'video', title: 'Vivir en equilibrio', description: 'Video de cierre y continuidad' },
          { id: 'sostener-resource-cp', type: 'pdf', title: 'Qué hacer si vuelven los síntomas', description: 'Guía de prevención de recaídas' }
        ],
        checkInFocus: 'estabilidad, autonomía, bienestar sostenido'
      }
    ],
    areas: [
      { id: 'desintoxicacion', name: 'Desintoxicación', icon: 'Leaf', phase: 'RESET' },
      { id: 'nutricion', name: 'Nutrición', icon: 'Apple', phase: 'NUTRIR' },
      { id: 'activacion', name: 'Activación Física', icon: 'Activity', phase: 'ACTIVAR' },
      { id: 'estres', name: 'Gestión del Estrés', icon: 'Heart', phase: 'SOSTENER' }
    ]
  },

  // -------------------------------------------------------------------------
  // MÓDULO: DESINTOXICACIÓN SISTÉMICA
  // -------------------------------------------------------------------------
  'desintoxicacion-sistemica': {
    id: 'desintoxicacion-sistemica',
    name: 'Desintoxicación Sistémica',
    fullName: 'EquilibraNatura – Desintoxicación Sistémica',
    description: 'Proceso de descarga progresiva que respeta el ritmo del cuerpo y estabiliza el sistema nervioso',
    tagline: 'Regulación progresiva, descarga de interferencias, estabilidad del sistema nervioso',
    principleStatement: 'Este módulo NO es un protocolo agresivo, ni un "detox rápido". Es un proceso de descarga respetuoso.',
    phases: [
      // 🟢 FASE 1: RESET - Descarga inicial y preparación del terreno
      {
        id: 'RESET',
        name: 'RESET',
        subtitle: 'Descarga inicial y preparación del terreno',
        description: 'Reducir la carga del sistema para que el cuerpo pueda comenzar a desintoxicarse de forma segura',
        gentleDescription: 'Estás preparando el terreno para la descarga. No hay prisa. Tu cuerpo decide el ritmo.',
        duration: 'Flexible',
        durationNote: 'El tiempo que tu sistema nervioso necesite para sentirse más estable',
        levels: [
          {
            id: 'minimum' as const,
            name: 'Mínimo suficiente',
            description: 'Lo esencial para comenzar la descarga sin sobreexigir. Totalmente válido.',
            recommendations: [
              'Hidratación consciente: agua tibia al despertar',
              'Reducir ultraprocesados y estimulantes (café, azúcar)',
              'Una pausa de regulación nerviosa (3 respiraciones lentas)',
              'Cena temprana y ligera',
              'Reducir exposición a pantallas antes de dormir'
            ]
          },
          {
            id: 'optimal' as const,
            name: 'Óptimo',
            description: 'Cuando hay energía para profundizar la preparación.',
            recommendations: [
              'Ayuno intermitente suave (12h) si el cuerpo lo tolera',
              'Infusiones depurativas suaves (diente de león, cardo mariano)',
              'Caminata suave de 15-20 minutos',
              'Baño tibio con sales de Epsom',
              'Diario de síntomas para observar sin juzgar'
            ]
          }
        ],
        signals: [
          'Sistema nervioso más tranquilo',
          'Menos ansiedad por alimentos',
          'Digestión menos pesada',
          'Sueño algo más profundo'
        ],
        transitionMessage: 'Tu cuerpo muestra señales de estar más preparado. Puedes explorar NUTRIR cuando lo sientas.',
        stayMessage: 'Quedarte en RESET más tiempo es perfectamente válido. Preparar bien el terreno es fundamental para una desintoxicación segura.',
        returnMessage: 'Volver a RESET es un acto de protección. A veces el cuerpo necesita volver a lo básico antes de seguir.',
        deliverables: [
          { id: 'reset-guide-ds', type: 'pdf', title: 'RESET – Preparar el terreno', description: 'Guía completa para la fase de descarga inicial' },
          { id: 'reset-intro-ds', type: 'video', title: 'Introducción a la Desintoxicación Sistémica', description: 'Video de bienvenida (5-10 min)' },
          { id: 'reset-checklist-ds', type: 'checklist', title: 'Mínimo suficiente en RESET', description: 'Lista de verificación descargable' }
        ],
        checkInFocus: 'descanso, digestión, reducción de carga, sistema nervioso'
      },
      
      // 🔵 FASE 2: NUTRIR - Reparación y soporte celular durante la desintoxicación
      {
        id: 'NUTRIR',
        name: 'NUTRIR',
        subtitle: 'Sostener mientras el cuerpo limpia',
        description: 'Dar al cuerpo los nutrientes necesarios para que pueda desintoxicarse sin déficits',
        gentleDescription: 'Estás nutriendo tu sistema mientras se limpia. Nutrir es proteger, no estimular.',
        duration: 'Flexible',
        durationNote: 'Hasta que sientas más estabilidad y energía durante el proceso',
        levels: [
          {
            id: 'minimum' as const,
            name: 'Mínimo suficiente',
            description: 'Nutrir sin sobrecargar. Válido para días de baja energía.',
            recommendations: [
              'Vegetales verdes en cada comida principal',
              'Proteína limpia y de fácil digestión',
              'Grasas saludables (aguacate, aceite de oliva)',
              'Hidratación constante con electrolitos naturales',
              'Evitar alimentos que interfieren (alcohol, azúcar, procesados)'
            ]
          },
          {
            id: 'optimal' as const,
            name: 'Óptimo',
            description: 'Cuando puedes dedicar más atención a la nutrición celular.',
            recommendations: [
              'Caldos de hueso o vegetales remineralizantes',
              'Alimentos ricos en antioxidantes (berries, crucíferas)',
              'Suplementación de soporte si es indicada (NAC, glutatión, vitamina C)',
              'Reducción de histaminas si hay sensibilidad',
              'Comidas preparadas con anticipación para evitar decisiones de último momento'
            ]
          }
        ],
        signals: [
          'Energía más estable durante el día',
          'Menos síntomas de desintoxicación intensos',
          'Piel con mejor aspecto',
          'Mayor claridad mental'
        ],
        transitionMessage: 'Tu cuerpo está sosteniendo bien el proceso. ACTIVAR puede ayudar a movilizar las vías de eliminación.',
        stayMessage: 'Nutrir bien durante la desintoxicación es esencial. No hay prisa. Proteger es prioridad.',
        returnMessage: 'Volver a NUTRIR es sabio. A veces necesitamos reforzar el soporte antes de activar más.',
        deliverables: [
          { id: 'nutrir-guide-ds', type: 'pdf', title: 'NUTRIR – Sostener mientras el cuerpo limpia', description: 'Guía de nutrición celular durante desintoxicación' },
          { id: 'nutrir-video-ds', type: 'video', title: 'Nutrición celular y desintoxicación', description: 'Video educativo sobre nutrientes clave' },
          { id: 'nutrir-resource-ds', type: 'pdf', title: 'Alimentos que ayudan al proceso de descarga', description: 'Lista de alimentos de soporte' }
        ],
        checkInFocus: 'nutrir es proteger, no estimular; energía estable, soporte celular'
      },
      
      // 🟠 FASE 3: ACTIVAR - Activación suave de vías de eliminación
      {
        id: 'ACTIVAR',
        name: 'ACTIVAR',
        subtitle: 'Mover sin forzar',
        description: 'Activar suavemente las vías naturales de eliminación sin sobreestimular el sistema',
        gentleDescription: 'Estás activando las vías de eliminación con respeto. Más energía no significa más exigencia.',
        duration: 'Flexible',
        durationNote: 'El tiempo necesario para que la activación sea suave, no agotadora',
        levels: [
          {
            id: 'minimum' as const,
            name: 'Mínimo suficiente',
            description: 'Activación gentil. Suficiente para mantener las vías abiertas.',
            recommendations: [
              'Caminata suave de 10-15 minutos',
              'Cepillado en seco (dry brushing) antes de la ducha',
              'Respiración profunda consciente (5 min)',
              'Estiramiento suave al despertar',
              'Hidratación con limón por la mañana'
            ]
          },
          {
            id: 'optimal' as const,
            name: 'Óptimo',
            description: 'Cuando hay energía para profundizar la activación.',
            recommendations: [
              'Rebote suave (mini trampolín) 5-10 min',
              'Sauna infrarroja o baño de sudoración (si se tolera)',
              'Yoga restaurativo o estiramientos profundos',
              'Enemas de café (solo si es indicado y tolerado)',
              'Exposición a luz natural por la mañana'
            ]
          }
        ],
        signals: [
          'Eliminación más regular',
          'Piel más clara',
          'Menos retención de líquidos',
          'Sensación de ligereza'
        ],
        transitionMessage: 'Tu cuerpo está respondiendo a la activación. SOSTENER te espera cuando sientas estabilidad.',
        stayMessage: 'La activación debe ser sostenible, no intensa. Quédate aquí sin exigirte más.',
        returnMessage: 'Volver a ACTIVAR después de una pausa es normal. El sistema a veces necesita descanso.',
        deliverables: [
          { id: 'activar-guide-ds', type: 'pdf', title: 'ACTIVAR – Mover sin forzar', description: 'Guía de activación de vías de eliminación' },
          { id: 'activar-audio-ds', type: 'audio', title: 'Advertencia: no sobreestimular', description: 'Audio clave sobre los límites de la activación' },
          { id: 'activar-visual-ds', type: 'visual', title: 'Señales de sobrecarga vs activación saludable', description: 'Recurso visual para identificar límites' }
        ],
        checkInFocus: 'más energía no significa más exigencia; activación suave, no agotamiento'
      },
      
      // 🟣 FASE 4: SOSTENER - Integración, estabilidad y prevención de recaídas
      {
        id: 'SOSTENER',
        name: 'SOSTENER',
        subtitle: 'Integrar la desintoxicación en la vida real',
        description: 'Mantener los cambios logrados y vivir desde la autorregulación sin recaer en hábitos tóxicos',
        gentleDescription: 'Estás integrando todo lo aprendido. Esta fase no termina porque la regulación es continua.',
        duration: 'Continuo',
        durationNote: 'Esta fase no tiene fin. Es donde integras la desintoxicación como forma de vida.',
        levels: [
          {
            id: 'minimum' as const,
            name: 'Mínimo suficiente',
            description: 'Mantener lo esencial. Sostenible incluso en días difíciles.',
            recommendations: [
              'Mantener hidratación consciente',
              'Evitar acumulación de tóxicos (alimentos, ambiente)',
              'Algún movimiento diario (aunque sea breve)',
              'Check-in diario para escucharte',
              'Descanso reparador como prioridad'
            ]
          },
          {
            id: 'optimal' as const,
            name: 'Óptimo',
            description: 'Cuando hay recursos para profundizar la integración.',
            recommendations: [
              'Ciclos periódicos de descarga suave (mensual/trimestral)',
              'Alimentación antiinflamatoria como base',
              'Gestión activa del estrés (el estrés es tóxico)',
              'Ambiente limpio (aire, agua, productos de cuidado)',
              'Conexión con naturaleza regularmente'
            ]
          }
        ],
        signals: [
          'Energía consistente sin altibajos',
          'Sistema inmune más estable',
          'Claridad mental sostenida',
          'Capacidad de detectar cuando algo interfiere',
          'Menor reactividad a estresores'
        ],
        transitionMessage: 'No hay fase siguiente. SOSTENER es donde integras todo y vives tu equilibrio.',
        stayMessage: 'Esta es tu fase de vida. Las pausas y vueltas a fases anteriores son normales y saludables.',
        returnMessage: 'Nunca se "sale" de SOSTENER. A veces se visitan fases anteriores para reforzar, y eso es regulación.',
        deliverables: [
          { id: 'sostener-guide-ds', type: 'pdf', title: 'SOSTENER – Integrar la desintoxicación en la vida real', description: 'Guía de mantenimiento y prevención de recaídas' },
          { id: 'sostener-video-ds', type: 'video', title: 'Cierre e integración', description: 'Video de cierre del módulo' },
          { id: 'sostener-resource-ds', type: 'pdf', title: 'Qué hacer si vuelven síntomas', description: 'Guía para manejar retornos sin alarma' }
        ],
        checkInFocus: 'normalizar pausas, permitir volver a fases previas, estabilidad como meta'
      }
    ],
    areas: [
      { id: 'descarga', name: 'Descarga', icon: 'Leaf', phase: 'RESET' },
      { id: 'nutricion-celular', name: 'Nutrición Celular', icon: 'Apple', phase: 'NUTRIR' },
      { id: 'eliminacion', name: 'Vías de Eliminación', icon: 'Activity', phase: 'ACTIVAR' },
      { id: 'integracion', name: 'Integración', icon: 'Heart', phase: 'SOSTENER' }
    ]
  }
};

// ============================================================================
// MÓDULO ACTIVO - Selección del módulo actual
// ============================================================================

// ID del módulo activo (cambiar aquí para activar otro módulo)
const ACTIVE_MODULE_ID = 'control-peso';
// Futuros módulos: 'desintoxicacion-sistemica', 'inflamacion-cronica', 'autoinmunidad', etc.

// ============================================================================
// CONFIGURACIÓN DEL SISTEMA
// ============================================================================

export const SYSTEM_CONFIG = {
  // Nombre global del sistema
  systemName: 'EquilibraNatura',
  systemTagline: 'Tu espacio de acompañamiento hacia el equilibrio',
  
  // Mensajes del sistema (lenguaje no punitivo - comunes a todos los módulos)
  coreMessages: {
    noFailure: 'En este sistema no hay retraso ni fallo. Solo hay escucha y adaptación.',
    returnNormalized: 'Volver a una fase anterior no es retroceder. Es regular.',
    stayNormalized: 'Permanecer más tiempo en una fase es válido. Tu cuerpo marca el ritmo.',
    progressInternal: 'El progreso se mide en señales internas, no en calendarios.',
    phase4Never_ends: 'SOSTENER no es el final. Es el espacio donde integras todo, sin prisa ni fecha de cierre.'
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // MENSAJES DE BIENVENIDA (Universal + Parametrizable por módulo)
  // ═══════════════════════════════════════════════════════════════════════════
  
  welcomeMessages: {
    // VERSIÓN BASE UNIVERSAL (común a todos los módulos)
    base: {
      title: 'Bienvenido/a.',
      paragraphs: [
        'Este no es un programa para exigirte más, ni para corregirte.',
        'Es un espacio para acompañar a tu cuerpo y a tu sistema a recuperar equilibrio, a su ritmo.',
        'Aquí no hay metas que cumplir ni resultados que demostrar.',
        'Hay momentos para descargar, para nutrir, para activar suavemente y para sostener en el tiempo.',
        'Cada día verás propuestas simples.',
        'Puedes tomarlas o no.',
        'Escuchar tu cuerpo también es parte del proceso.',
        'Este sistema no empuja.',
        'Acompaña.',
        'Y confía en tu capacidad de autorregularte.'
      ],
      // Versión estructurada para display
      sections: {
        opening: 'Este no es un programa para exigirte más, ni para corregirte.\nEs un espacio para acompañar a tu cuerpo y a tu sistema a recuperar equilibrio, a su ritmo.',
        noGoals: 'Aquí no hay metas que cumplir ni resultados que demostrar.\nHay momentos para descargar, para nutrir, para activar suavemente y para sostener en el tiempo.',
        proposals: 'Cada día verás propuestas simples.\nPuedes tomarlas o no.\nEscuchar tu cuerpo también es parte del proceso.',
        closing: 'Este sistema no empuja.\nAcompaña.\nY confía en tu capacidad de autorregularte.'
      }
    },
    
    // VERSIÓN CORTA (2-3 párrafos para primera pantalla)
    short: {
      title: 'Bienvenido/a.',
      text: 'Este no es un programa para exigirte más, ni para corregirte.\nEs un espacio para acompañar a tu cuerpo y a tu sistema a recuperar equilibrio, a su ritmo.\n\nCada día verás propuestas simples. Puedes tomarlas o no.\nEscuchar tu cuerpo también es parte del proceso.\n\nEste sistema no empuja. Acompaña.',
      // Array para renderizado flexible
      paragraphs: [
        'Este no es un programa para exigirte más, ni para corregirte. Es un espacio para acompañar a tu cuerpo y a tu sistema a recuperar equilibrio, a su ritmo.',
        'Cada día verás propuestas simples. Puedes tomarlas o no. Escuchar tu cuerpo también es parte del proceso.',
        'Este sistema no empuja. Acompaña.'
      ]
    },

    // PLANTILLA PARAMETRIZABLE (para módulos específicos)
    // El {moduleContext} se reemplaza dinámicamente según el módulo activo
    template: {
      title: 'Bienvenido/a.',
      paragraphs: [
        'Este no es un programa para exigirte más, ni para corregirte.',
        'Es un espacio para acompañar a tu cuerpo y a tu sistema a recuperar equilibrio, a su ritmo.',
        '{moduleContext}', // <- Se inserta aquí el contexto específico del módulo
        'Aquí no hay metas que cumplir ni resultados que demostrar.',
        'Hay momentos para descargar, para nutrir, para activar suavemente y para sostener en el tiempo.',
        'Cada día verás propuestas simples.',
        'Puedes tomarlas o no.',
        'Escuchar tu cuerpo también es parte del proceso.',
        'Este sistema no empuja.',
        'Acompaña.',
        'Y confía en tu capacidad de autorregularte.'
      ]
    },

    // CONTEXTOS ESPECÍFICOS POR MÓDULO (para la plantilla)
    moduleContexts: {
      'control-peso': 'Este espacio está centrado en regular tu peso desde el equilibrio interno, no desde la restricción ni la exigencia.',
      'desintoxicacion': 'Este espacio está centrado en apoyar los procesos naturales de eliminación y descanso de tu cuerpo.',
      'diabetes': 'Este espacio está centrado en acompañar la regulación de tu metabolismo desde el respeto a tu ritmo.',
      'autoinmune': 'Este espacio está centrado en apoyar a tu sistema inmune desde la calma y la regulación interna.',
      'digestivo': 'Este espacio está centrado en acompañar a tu sistema digestivo hacia su equilibrio natural.',
      'hormonal': 'Este espacio está centrado en apoyar la regulación hormonal desde la escucha de tu cuerpo.',
      'estres': 'Este espacio está centrado en acompañar a tu sistema nervioso hacia la calma y la regulación.',
      'sueno': 'Este espacio está centrado en apoyar tus ritmos naturales de descanso y recuperación.'
    }
  },
  
  // Módulo activo actual
  activeModule: MODULES[ACTIVE_MODULE_ID],
  
  // Lista de módulos disponibles (para futuro selector)
  availableModules: Object.keys(MODULES).map(key => ({
    id: MODULES[key].id,
    name: MODULES[key].name,
    fullName: MODULES[key].fullName,
    description: MODULES[key].description
  }))
};

// ============================================================================
// TIPOS DE PROGRAMA (Comunes a todos los módulos)
// ============================================================================

export const PROGRAM_TYPES = {
  GRUPAL: {
    id: 'GRUPAL',
    name: 'Grupal Acompañada',
    price: 197,
    description: 'Comparte el proceso con otras personas que también buscan su equilibrio.',
    features: [
      'Acceso a todas las fases del programa',
      'Sesiones grupales semanales',
      'Comunidad de apoyo',
      'Recursos descargables'
    ],
    // Beneficios específicos que se muestran en cada fase
    phaseFeatures: {
      title: 'Tu espacio grupal incluye:',
      items: [
        { icon: 'Download', label: 'Recursos descargables', desc: 'Guías, recetas y material de apoyo para cada fase' },
        { icon: 'Users', label: 'Sesiones grupales', desc: 'Encuentros semanales con el grupo y facilitador' },
        { icon: 'MessageCircle', label: 'Comunidad de apoyo', desc: 'Espacio compartido con quienes transitan el mismo proceso' }
      ]
    },
    valueMessage: 'El valor de tu plan está en el sistema de regulación + el poder del grupo + recursos de calidad.',
    noIndividualNote: 'Este plan no incluye acompañamiento individual. El proceso grupal es igual de valioso y muchas personas encuentran gran apoyo en la experiencia compartida.'
  },
  INDIVIDUAL: {
    id: 'INDIVIDUAL',
    name: 'Individual Base',
    price: 397,
    description: 'Un acompañamiento más cercano, a tu propio ritmo.',
    features: [
      'Todo lo de Grupal',
      'Sesiones individuales quincenales',
      'Plan personalizado',
      'Soporte prioritario'
    ],
    phaseFeatures: {
      title: 'Tu espacio individual incluye:',
      items: [
        { icon: 'User', label: 'Sesiones quincenales 1:1', desc: '2 sesiones individuales al mes con tu facilitador' },
        { icon: 'Settings', label: 'Plan personalizado', desc: 'Ajustes del sistema adaptados a tu proceso' },
        { icon: 'Clock', label: 'Soporte prioritario', desc: 'Respuesta en 24-48h a tus consultas' }
      ]
    },
    // Beneficios adicionales claros
    sessionDetails: {
      frequency: 'Quincenal (2 veces al mes)',
      duration: '45-60 minutos por sesión',
      format: 'Videollamada o presencial',
      preparation: 'El facilitador revisa tu check-in y diario antes de cada sesión'
    },
    supportDetails: {
      responseTime: '24-48 horas hábiles',
      channel: 'Mensajes dentro de la plataforma',
      scope: 'Consultas sobre el proceso y ajustes del plan'
    },
    valueMessage: 'Tu plan combina el sistema de regulación con acompañamiento individual quincenal. Tu facilitador revisa tu progreso para personalizar cada sesión.',
    clarification: 'Este plan incluye acompañamiento quincenal, no contacto diario ni acompañamiento continuo. El soporte prioritario es para consultas puntuales entre sesiones.'
  },
  PREMIUM: {
    id: 'PREMIUM',
    name: 'Premium Personalizada',
    price: 697,
    description: 'El máximo nivel de atención y personalización.',
    features: [
      'Todo lo de Individual',
      'Sesiones semanales 1:1',
      'Mensajería directa',
      'Alertas y ajustes proactivos'
    ],
    phaseFeatures: {
      title: 'Tu espacio premium incluye:',
      items: [
        { icon: 'User', label: 'Sesiones semanales 1:1', desc: '4 sesiones al mes (45-60 min)' },
        { icon: 'MessageCircle', label: 'Canal directo', desc: 'Mensajería con respuesta en 12-24h' },
        { icon: 'Bell', label: 'Acompañamiento activo', desc: 'Tu facilitador detecta patrones y puede contactarte' },
        { icon: 'Settings', label: 'Ajustes continuos', desc: 'Plan adaptado según tu evolución' }
      ]
    },
    // Beneficios adicionales claros
    sessionDetails: {
      frequency: 'Semanal (4 veces al mes)',
      duration: '45-60 minutos por sesión',
      format: 'Videollamada o presencial',
      preparation: 'El facilitador hace lectura activa de check-ins y diario antes de cada sesión'
    },
    supportDetails: {
      responseTime: '12-24 horas hábiles',
      channel: 'Mensajería directa dentro de la plataforma',
      scope: 'Consultas, dudas y ajustes del proceso',
      proactiveContact: 'El facilitador puede iniciar contacto si detecta patrones que requieren atención'
    },
    alertSystem: {
      description: 'Sistema de alertas suaves que detecta patrones en tus check-ins',
      types: ['Energía baja sostenida', 'Estrés elevado continuo', 'Malestar corporal recurrente'],
      action: 'El facilitador recibe una señal y puede contactarte de forma proactiva'
    },
    valueMessage: 'Acompañamiento cercano con lectura activa de tu proceso. Tu facilitador puede contactarte proactivamente cuando detecta señales que merecen atención.',
    clarification: 'El canal directo tiene tiempos de respuesta definidos (12-24h hábiles). El acompañamiento es cercano pero con límites saludables: no es disponibilidad 24/7 ni reemplaza atención de emergencia.',
    autonomyMessage: 'El objetivo es que desarrolles tu propia capacidad de regulación. El acompañamiento intensivo es temporal; la autonomía es la meta.'
  }
};

// Helper para obtener los features del programa
export function getProgramFeatures(programType: string) {
  return PROGRAM_TYPES[programType as keyof typeof PROGRAM_TYPES] || PROGRAM_TYPES.GRUPAL;
}

// Helpers
export function getSystemName() {
  return SYSTEM_CONFIG.systemName;
}

export function getModuleName() {
  return SYSTEM_CONFIG.activeModule.name;
}

export function getFullModuleName() {
  return SYSTEM_CONFIG.activeModule.fullName;
}

export function getPhases() {
  return SYSTEM_CONFIG.activeModule.phases;
}

export function getPhaseById(phaseId: string): ModulePhase | undefined {
  return SYSTEM_CONFIG.activeModule.phases.find(p => p.id === phaseId);
}

export function getPhaseIndex(phaseId: string): number {
  return SYSTEM_CONFIG.activeModule.phases.findIndex(p => p.id === phaseId);
}

export function getNextPhase(currentPhaseId: string): ModulePhase | null {
  const currentIndex = getPhaseIndex(currentPhaseId);
  if (currentIndex === -1 || currentIndex >= SYSTEM_CONFIG.activeModule.phases.length - 1) {
    return null;
  }
  return SYSTEM_CONFIG.activeModule.phases[currentIndex + 1];
}

export function getPreviousPhase(currentPhaseId: string): ModulePhase | null {
  const currentIndex = getPhaseIndex(currentPhaseId);
  if (currentIndex <= 0) {
    return null;
  }
  return SYSTEM_CONFIG.activeModule.phases[currentIndex - 1];
}

// Determina el nivel recomendado según la capacidad del día
export function getRecommendedLevel(capacityLevel: 'BAJA' | 'MEDIA' | 'BUENA'): 'minimum' | 'optimal' {
  if (capacityLevel === 'BAJA') return 'minimum';
  if (capacityLevel === 'MEDIA') return 'minimum'; // En día medio, mínimo es suficiente
  return 'optimal'; // Solo en día bueno se sugiere óptimo
}

// Obtiene las recomendaciones de fase según la capacidad del día
export function getPhaseRecommendations(phaseId: string, capacityLevel: 'BAJA' | 'MEDIA' | 'BUENA'): readonly string[] {
  const phase = getPhaseById(phaseId);
  if (!phase) return [];
  
  const level = getRecommendedLevel(capacityLevel);
  const phaseLevel = phase.levels.find(l => l.id === level);
  return phaseLevel?.recommendations || [];
}

// Mensaje contextual del día para la fase
export function getPhaseContextMessage(phaseId: string, capacityLevel: 'BAJA' | 'MEDIA' | 'BUENA'): string {
  const phase = getPhaseById(phaseId);
  if (!phase) return '';
  
  const messages: Record<string, Record<string, string>> = {
    RESET: {
      BAJA: 'Hoy sostener es suficiente. El reset también se hace descansando.',
      MEDIA: 'Hoy puedes hacer lo mínimo de tu reset. Eso ya es avanzar.',
      BUENA: 'Hay energía para profundizar en tu reset. Hazlo con gentileza.'
    },
    NUTRIR: {
      BAJA: 'Hoy nutrirte es simplemente comer con calma. Nada más.',
      MEDIA: 'Puedes incluir algo nutritivo hoy. Sin presión de perfección.',
      BUENA: 'Buen día para explorar opciones que nutran más profundamente.'
    },
    ACTIVAR: {
      BAJA: 'Hoy activar puede ser solo estirar 2 minutos. Es suficiente.',
      MEDIA: 'Un poco de movimiento si el cuerpo lo pide. Escúchalo.',
      BUENA: 'Tu cuerpo tiene energía para moverse. Disfrútalo.'
    },
    SOSTENER: {
      BAJA: 'Sostener no significa hacer todo. Hoy mantén lo esencial.',
      MEDIA: 'Mantén tu equilibrio sin exigirte. Fluye con el día.',
      BUENA: 'Día para disfrutar tu equilibrio y nutrirlo con lo que te hace bien.'
    }
  };
  
  return messages[phaseId]?.[capacityLevel] || phase.gentleDescription;
}

// Orden de fases para navegación
export const PHASE_ORDER = ['RESET', 'NUTRIR', 'ACTIVAR', 'SOSTENER'] as const;

// Nombres para display
export const PHASE_DISPLAY_NAMES: Record<string, string> = {
  RESET: 'RESET',
  NUTRIR: 'NUTRIR',
  ACTIVAR: 'ACTIVAR',
  SOSTENER: 'SOSTENER'
};

// Subtítulos
export const PHASE_SUBTITLES: Record<string, string> = {
  RESET: 'Preparar el terreno',
  NUTRIR: 'Restaurar la función',
  ACTIVAR: 'Estimular sin forzar',
  SOSTENER: 'Estabilizar e integrar'
};


// ============================================================================
// HELPERS PARA MÓDULOS Y ENTREGABLES
// ============================================================================

// Obtiene un módulo específico por ID
export function getModuleById(moduleId: string): SystemModule | undefined {
  return MODULES[moduleId];
}

// Obtiene todos los módulos disponibles
export function getAllModules(): SystemModule[] {
  return Object.values(MODULES);
}

// Obtiene los entregables de una fase específica
export function getPhaseDeliverables(phaseId: string): readonly PhaseDeliverable[] {
  const phase = getPhaseById(phaseId);
  return phase?.deliverables || [];
}

// Obtiene todos los entregables del módulo activo
export function getAllDeliverables(): PhaseDeliverable[] {
  return SYSTEM_CONFIG.activeModule.phases.flatMap(phase => [...phase.deliverables]);
}

// Obtiene el enfoque del check-in para una fase
export function getCheckInFocus(phaseId: string): string {
  const phase = getPhaseById(phaseId);
  return phase?.checkInFocus || '';
}

// Obtiene el subtítulo de una fase según el módulo activo
export function getPhaseSubtitle(phaseId: string): string {
  const phase = getPhaseById(phaseId);
  return phase?.subtitle || PHASE_SUBTITLES[phaseId] || '';
}

// Obtiene los mensajes contextuales de fase según el módulo activo
export function getPhaseContextMessages(phaseId: string): {
  transition: string;
  stay: string;
  return: string;
} {
  const phase = getPhaseById(phaseId);
  return {
    transition: phase?.transitionMessage || '',
    stay: phase?.stayMessage || '',
    return: phase?.returnMessage || ''
  };
}

// Obtiene el principio del módulo activo (lo que NO es)
export function getModulePrincipleStatement(): string {
  return SYSTEM_CONFIG.activeModule.principleStatement;
}

// Obtiene el tagline del módulo activo
export function getModuleTagline(): string {
  return SYSTEM_CONFIG.activeModule.tagline;
}

// Verifica si un módulo específico está activo
export function isModuleActive(moduleId: string): boolean {
  return SYSTEM_CONFIG.activeModule.id === moduleId;
}

// Obtiene las áreas de trabajo del módulo activo
export function getModuleAreas() {
  return SYSTEM_CONFIG.activeModule.areas;
}

// ============================================================================
// HELPERS PARA MENSAJES DE BIENVENIDA
// ============================================================================

// Obtiene el mensaje de bienvenida base universal (sin contexto de módulo)
export function getWelcomeMessageBase() {
  return SYSTEM_CONFIG.welcomeMessages.base;
}

// Obtiene el mensaje de bienvenida corto (para primera pantalla)
export function getWelcomeMessageShort() {
  return SYSTEM_CONFIG.welcomeMessages.short;
}

// Obtiene el mensaje de bienvenida parametrizado para el módulo activo
export function getWelcomeMessageForModule(moduleId?: string): {
  title: string;
  paragraphs: string[];
} {
  const id = moduleId || SYSTEM_CONFIG.activeModule.id;
  const template = SYSTEM_CONFIG.welcomeMessages.template;
  const moduleContext = SYSTEM_CONFIG.welcomeMessages.moduleContexts[id as keyof typeof SYSTEM_CONFIG.welcomeMessages.moduleContexts];
  
  // Si no hay contexto específico para el módulo, devolver la versión base
  if (!moduleContext) {
    return SYSTEM_CONFIG.welcomeMessages.base;
  }
  
  // Reemplazar {moduleContext} en la plantilla
  const paragraphs = template.paragraphs.map(p => 
    p === '{moduleContext}' ? moduleContext : p
  );
  
  return {
    title: template.title,
    paragraphs
  };
}

// Obtiene el contexto específico de un módulo legado (una línea)
export function getLegacyModuleWelcomeContext(moduleId?: string): string {
  const id = moduleId || SYSTEM_CONFIG.activeModule.id;
  return SYSTEM_CONFIG.welcomeMessages.moduleContexts[id as keyof typeof SYSTEM_CONFIG.welcomeMessages.moduleContexts] || '';
}

// Genera el mensaje corto parametrizado para un módulo específico
export function getWelcomeMessageShortForModule(moduleId?: string): {
  title: string;
  paragraphs: string[];
} {
  const id = moduleId || SYSTEM_CONFIG.activeModule.id;
  const short = SYSTEM_CONFIG.welcomeMessages.short;
  const moduleContext = SYSTEM_CONFIG.welcomeMessages.moduleContexts[id as keyof typeof SYSTEM_CONFIG.welcomeMessages.moduleContexts];
  
  // Si hay contexto de módulo, insertarlo en el primer párrafo
  if (moduleContext) {
    return {
      title: short.title,
      paragraphs: [
        short.paragraphs[0],
        moduleContext,
        ...short.paragraphs.slice(1)
      ]
    };
  }
  
  return short;
}

// ============================================================================
// HELPERS PARA HERRAMIENTAS DE APOYO
// ============================================================================

// Obtiene la configuración de herramientas para una fase del módulo activo
export function getPhaseSupportTools(phaseId: string): PhaseToolsConfig | undefined {
  const moduleId = SYSTEM_CONFIG.activeModule.id;
  const moduleTools = SUPPORT_TOOLS_BY_MODULE[moduleId];
  return moduleTools?.[phaseId];
}

// Obtiene las herramientas de una categoría específica para una fase
export function getToolsByCategory(
  phaseId: string, 
  category: SupportToolCategory
): readonly SupportTool[] {
  const phaseTools = getPhaseSupportTools(phaseId);
  return phaseTools?.tools[category] || [];
}

// Obtiene herramientas filtradas por intensidad según la capacidad del día
export function getToolsByCapacity(
  phaseId: string, 
  capacityLevel: 'BAJA' | 'MEDIA' | 'BUENA'
): PhaseSupportTools | null {
  const phaseTools = getPhaseSupportTools(phaseId);
  if (!phaseTools) return null;

  // Define qué intensidades mostrar según capacidad
  const allowedIntensities: Record<string, ('suave' | 'media' | 'activa')[]> = {
    BAJA: ['suave'],  // Solo herramientas suaves
    MEDIA: ['suave', 'media'],  // Suaves y medias
    BUENA: ['suave', 'media', 'activa'],  // Todas
  };

  const allowed = allowedIntensities[capacityLevel] || ['suave'];

  return {
    hierbas: phaseTools.tools.hierbas.filter(t => allowed.includes(t.intensity)),
    homeopatia: phaseTools.tools.homeopatia.filter(t => allowed.includes(t.intensity)),
    suplementos: phaseTools.tools.suplementos.filter(t => allowed.includes(t.intensity)),
    terapias: phaseTools.tools.terapias.filter(t => allowed.includes(t.intensity)),
  };
}

// Obtiene el mensaje de capacidad para herramientas
export function getToolsCapacityMessage(capacityLevel: 'BAJA' | 'MEDIA' | 'BUENA'): string {
  return SUPPORT_TOOLS_MESSAGES.byCapacity[capacityLevel];
}

// Obtiene las advertencias de una fase (especialmente para ACTIVAR)
export function getPhaseToolWarnings(phaseId: string): readonly string[] {
  const phaseTools = getPhaseSupportTools(phaseId);
  return phaseTools?.warnings || [];
}

// Obtiene la nota de autonomía de una fase (especialmente para SOSTENER)
export function getPhaseAutonomyNote(phaseId: string): string | undefined {
  const phaseTools = getPhaseSupportTools(phaseId);
  return phaseTools?.autonomyNote;
}

// Obtiene el mensaje introductorio de herramientas para una fase
export function getPhaseToolsMessage(phaseId: string): string {
  const phaseTools = getPhaseSupportTools(phaseId);
  return phaseTools?.phaseMessage || '';
}

// Obtiene la guía de selección para una fase
export function getPhaseSelectionGuidance(phaseId: string): string {
  const phaseTools = getPhaseSupportTools(phaseId);
  return phaseTools?.selectionGuidance || SUPPORT_TOOLS_MESSAGES.core.lessIsMore;
}

// Verifica si la fase actual tiene advertencias de sobreestimulación
export function hasOverloadWarnings(phaseId: string): boolean {
  const warnings = getPhaseToolWarnings(phaseId);
  return warnings.length > 0;
}

// Obtiene los mensajes core de herramientas
export function getSupportToolsCoreMessages() {
  return SUPPORT_TOOLS_MESSAGES.core;
}

// Obtiene la introducción de una categoría de herramientas
export function getCategoryIntro(category: SupportToolCategory): string {
  return SUPPORT_TOOLS_MESSAGES.categoryIntros[category];
}

// Obtiene las señales de sobrecarga
export function getOverloadSigns(): readonly string[] {
  return SUPPORT_TOOLS_MESSAGES.overloadWarnings.signs;
}

// Obtiene el mensaje de acción ante sobrecarga
export function getOverloadAction(): string {
  return SUPPORT_TOOLS_MESSAGES.overloadWarnings.action;
}

// Verifica si se deben mostrar herramientas activas según la fase
export function shouldShowActiveTools(phaseId: string): boolean {
  // En SOSTENER, no se muestran herramientas activas
  return phaseId !== 'SOSTENER';
}

// Obtiene todas las herramientas de todas las categorías para una fase
export function getAllPhaseTools(phaseId: string): SupportTool[] {
  const phaseTools = getPhaseSupportTools(phaseId);
  if (!phaseTools) return [];
  
  return [
    ...phaseTools.tools.hierbas,
    ...phaseTools.tools.homeopatia,
    ...phaseTools.tools.suplementos,
    ...phaseTools.tools.terapias,
  ];
}

// Categorías de herramientas con metadata para UI
export const TOOL_CATEGORIES: Record<SupportToolCategory, {
  name: string;
  icon: string;
  description: string;
}> = {
  hierbas: {
    name: 'Hierbas',
    icon: 'Leaf',
    description: 'Infusiones y plantas medicinales'
  },
  homeopatia: {
    name: 'Homeopatía',
    icon: 'Droplets',
    description: 'Remedios homeopáticos'
  },
  suplementos: {
    name: 'Suplementos',
    icon: 'Pill',
    description: 'Vitaminas, minerales y compuestos'
  },
  terapias: {
    name: 'Terapias Alternativas',
    icon: 'Sparkles',
    description: 'Prácticas complementarias'
  }
};

// =====================================================
// CONFIGURACIÓN DE VISIBILIDAD DE RECURSOS POR FASE
// =====================================================
// Principio rector: Mostrar solo lo esencial para la experiencia diaria
// El resto debe estar disponible, pero no empujado

export type ResourceVisibilityLevel = 'PRIMARY' | 'SECONDARY' | 'HIDDEN';

interface PhaseResourceVisibility {
  phase: string;
  rules: {
    type: string;
    titlePattern?: string; // Patrón para identificar recursos específicos
    visibility: ResourceVisibilityLevel;
    description?: string;
  }[];
}

export const RESOURCE_VISIBILITY_CONFIG: PhaseResourceVisibility[] = [
  {
    phase: 'RESET',
    rules: [
      { type: 'VIDEO', visibility: 'PRIMARY', description: 'Video de fase RESET' },
      { type: 'PDF', visibility: 'HIDDEN', description: 'PDF RESET - disponible bajo ver más' },
      { type: 'CHECKLIST', visibility: 'HIDDEN', description: 'Checklists ocultos' },
    ]
  },
  {
    phase: 'NUTRIR',
    rules: [
      { type: 'VIDEO', visibility: 'PRIMARY', description: 'Video de fase NUTRIR' },
      { type: 'PDF', titlePattern: 'alimentos', visibility: 'SECONDARY', description: 'PDF Alimentos que regulan' },
      { type: 'PDF', visibility: 'HIDDEN', description: 'PDF marco NUTRIR - disponible bajo ver más' },
      { type: 'CHECKLIST', visibility: 'HIDDEN', description: 'Checklists ocultos' },
    ]
  },
  {
    phase: 'ACTIVAR',
    rules: [
      { type: 'VIDEO', visibility: 'PRIMARY', description: 'Video de fase ACTIVAR' },
      { type: 'PDF', visibility: 'HIDDEN', description: 'PDF ACTIVAR - disponible bajo ver más' },
      { type: 'CHECKLIST', visibility: 'HIDDEN', description: 'Checklists de rutinas ocultos' },
    ]
  },
  {
    phase: 'SOSTENER',
    rules: [
      { type: 'VIDEO', visibility: 'PRIMARY', description: 'Video de fase SOSTENER' },
      { type: 'PDF', titlePattern: 'síntomas|sintomas|vuelven', visibility: 'SECONDARY', description: 'PDF Qué hacer si vuelven los síntomas' },
      { type: 'PDF', visibility: 'HIDDEN', description: 'PDF marco SOSTENER - disponible bajo ver más' },
      { type: 'CHECKLIST', visibility: 'HIDDEN', description: 'Checklists ocultos' },
    ]
  }
];

// Función para determinar la visibilidad de un recurso
export function getResourceVisibility(
  resourceType: string,
  resourceTitle: string,
  phase: string
): ResourceVisibilityLevel {
  const phaseConfig = RESOURCE_VISIBILITY_CONFIG.find(c => c.phase === phase);
  if (!phaseConfig) return 'PRIMARY'; // Default visible si no hay config
  
  const titleLower = resourceTitle.toLowerCase();
  
  // Buscar regla específica por título primero
  for (const rule of phaseConfig.rules) {
    if (rule.type === resourceType && rule.titlePattern) {
      const patterns = rule.titlePattern.split('|');
      if (patterns.some(p => titleLower.includes(p.toLowerCase()))) {
        return rule.visibility;
      }
    }
  }
  
  // Buscar regla general por tipo
  for (const rule of phaseConfig.rules) {
    if (rule.type === resourceType && !rule.titlePattern) {
      return rule.visibility;
    }
  }
  
  return 'PRIMARY'; // Default visible
}

// Mensajes para la UI de recursos
export const RESOURCE_VISIBILITY_MESSAGES = {
  hiddenSection: {
    title: 'Más recursos disponibles',
    description: 'Recursos adicionales que puedes explorar si sientes que los necesitas.',
    button: 'Necesito más apoyo',
    collapseButton: 'Ocultar recursos adicionales'
  },
  secondarySection: {
    title: 'Recursos de apoyo',
    description: 'Material complementario disponible para ti.'
  },
  philosophy: {
    light: 'Tu experiencia diaria se mantiene ligera. Los recursos adicionales están disponibles cuando tú los busques.',
    noOverload: 'Sin sobrecarga. El sistema acompaña, no dirige.'
  }
};

// =====================================================
// LÓGICA DE APARICIÓN DE PDFs BASADA EN NECESIDAD SENTIDA
// =====================================================
// Principio rector: Los PDFs se muestran solo como respuesta a una 
// posible pregunta interna del usuario, no de forma automática.

export type InteractionType = 
  | 'VIDEO_VIEWED'       // Usuario vio un video
  | 'PHASE_ENTERED'      // Usuario entró a una fase
  | 'RESOURCE_REQUESTED' // Usuario solicitó "¿Qué es esta fase?"
  | 'CHECKIN_COMPLETED'; // Usuario completó un check-in

export type PDFTriggerId = 
  | 'pdf-reset-marco'
  | 'pdf-nutrir-marco'
  | 'pdf-nutrir-alimentos'
  | 'pdf-activar-marco'
  | 'pdf-sostener-marco'
  | 'pdf-sostener-sintomas';

interface PDFTriggerConfig {
  id: PDFTriggerId;
  titlePattern: string;  // Para identificar el PDF en la BD
  phase: string;
  triggerType: 'USER_ACTION' | 'BEHAVIOR_PATTERN' | 'FACILITATOR_MANUAL' | 'PHASE_ENTRY';
  description: string;
  userActionLabel?: string;  // Texto del botón si es acción del usuario
  checkCondition: (context: TriggerContext) => boolean;
}

export interface TriggerContext {
  userId: string;
  currentPhase: string;
  previousPhase?: string;
  interactions: Array<{
    interactionType: string;
    phase?: string;
    resourceId?: string;
    createdAt: Date;
  }>;
  checkIns: Array<{
    energyLevel: number;
    capacityLevel: string;
    createdAt: Date;
  }>;
  manualUnlocks: Array<{
    resourceId: string;
  }>;
  isFirstPhaseEntry: boolean;
  phaseEntriesCount: number;
}

// Configuración de triggers para cada PDF
export const PDF_TRIGGER_CONFIG: PDFTriggerConfig[] = [
  {
    id: 'pdf-reset-marco',
    titlePattern: 'reset|marco reset|fase reset',
    phase: 'RESET',
    triggerType: 'USER_ACTION',
    description: 'Visible solo cuando el usuario pregunta "¿Qué es esta fase?"',
    userActionLabel: '¿Qué es esta fase?',
    checkCondition: (ctx) => {
      // Solo visible si el usuario lo solicitó explícitamente
      return ctx.interactions.some(
        i => i.interactionType === 'RESOURCE_REQUESTED' && 
             i.phase === 'RESET'
      );
    }
  },
  {
    id: 'pdf-nutrir-marco',
    titlePattern: 'nutrir|marco nutrir|fase nutrir',
    phase: 'NUTRIR',
    triggerType: 'BEHAVIOR_PATTERN',
    description: 'Visible solo después de ver el video de fase NUTRIR',
    checkCondition: (ctx) => {
      // Solo visible si vio el video de NUTRIR
      return ctx.interactions.some(
        i => i.interactionType === 'VIDEO_VIEWED' && 
             i.phase === 'NUTRIR'
      );
    }
  },
  {
    id: 'pdf-nutrir-alimentos',
    titlePattern: 'alimentos|alimentos que regulan',
    phase: 'NUTRIR',
    triggerType: 'BEHAVIOR_PATTERN',
    description: 'Visible tras múltiples entradas con energía media/baja o por activación manual',
    checkCondition: (ctx) => {
      // Verificar desbloqueo manual por facilitador
      if (ctx.manualUnlocks.some(u => u.resourceId.includes('alimentos'))) {
        return true;
      }
      
      // Contar entradas a NUTRIR con energía media o baja
      const nutrirCheckIns = ctx.checkIns.filter(c => {
        const isRecent = new Date(c.createdAt) > new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
        const isLowOrMedium = c.energyLevel <= 3;
        return isRecent && isLowOrMedium;
      });
      
      // Mostrar si hay 3+ check-ins con energía media/baja en las últimas 2 semanas
      return nutrirCheckIns.length >= 3;
    }
  },
  {
    id: 'pdf-activar-marco',
    titlePattern: 'activar|marco activar|fase activar',
    phase: 'ACTIVAR',
    triggerType: 'BEHAVIOR_PATTERN',
    description: 'Visible solo tras señales de sobreesfuerzo (cambio rápido de energía alta a baja)',
    checkCondition: (ctx) => {
      // Buscar patrón de sobreesfuerzo: cambio rápido de alta a baja
      const recentCheckIns = ctx.checkIns
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5);
      
      if (recentCheckIns.length < 2) return false;
      
      // Detectar caída de energía (de 4-5 a 1-2 en días consecutivos)
      for (let i = 0; i < recentCheckIns.length - 1; i++) {
        const current = recentCheckIns[i];
        const previous = recentCheckIns[i + 1];
        
        if (previous.energyLevel >= 4 && current.energyLevel <= 2) {
          return true;
        }
      }
      
      return false;
    }
  },
  {
    id: 'pdf-sostener-marco',
    titlePattern: 'sostener|marco sostener|fase sostener',
    phase: 'SOSTENER',
    triggerType: 'PHASE_ENTRY',
    description: 'Visible solo en la primera entrada a SOSTENER, como enlace secundario',
    checkCondition: (ctx) => {
      return ctx.currentPhase === 'SOSTENER' && ctx.isFirstPhaseEntry;
    }
  },
  {
    id: 'pdf-sostener-sintomas',
    titlePattern: 'síntomas|sintomas|vuelven los síntomas',
    phase: 'SOSTENER',
    triggerType: 'BEHAVIOR_PATTERN',
    description: 'Visible cuando el usuario regresa a fases anteriores o muestra descenso sostenido',
    checkCondition: (ctx) => {
      // Caso 1: Usuario regresó a una fase anterior
      if (ctx.previousPhase && ctx.currentPhase === 'SOSTENER') {
        const phaseOrder = ['RESET', 'NUTRIR', 'ACTIVAR', 'SOSTENER'];
        const prevIndex = phaseOrder.indexOf(ctx.previousPhase);
        const currIndex = phaseOrder.indexOf(ctx.currentPhase);
        
        // Si vino de una fase anterior (regresión)
        if (prevIndex < currIndex && prevIndex >= 0) {
          return true;
        }
      }
      
      // Caso 2: Descenso sostenido de energía después de estabilidad
      const recentCheckIns = ctx.checkIns
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 7);
      
      if (recentCheckIns.length >= 5) {
        // Verificar si había estabilidad (3+ días con energía alta)
        const hadStability = recentCheckIns.slice(2).filter(c => c.energyLevel >= 4).length >= 3;
        // Verificar si ahora hay descenso (2+ días recientes con energía baja)
        const hasDecline = recentCheckIns.slice(0, 2).filter(c => c.energyLevel <= 2).length >= 2;
        
        if (hadStability && hasDecline) {
          return true;
        }
      }
      
      return false;
    }
  }
];

// Función para evaluar qué PDFs deben mostrarse a un usuario
export function evaluatePDFTriggers(context: TriggerContext): PDFTriggerId[] {
  const triggeredPDFs: PDFTriggerId[] = [];
  
  for (const config of PDF_TRIGGER_CONFIG) {
    if (config.checkCondition(context)) {
      triggeredPDFs.push(config.id);
    }
  }
  
  return triggeredPDFs;
}

// Obtener configuración de un PDF específico
export function getPDFTriggerConfig(id: PDFTriggerId): PDFTriggerConfig | undefined {
  return PDF_TRIGGER_CONFIG.find(c => c.id === id);
}

// Obtener PDFs con acción de usuario disponibles para una fase
export function getUserActionPDFs(phase: string): PDFTriggerConfig[] {
  return PDF_TRIGGER_CONFIG.filter(
    c => c.phase === phase && c.triggerType === 'USER_ACTION'
  );
}

// Mensajes para la UI de PDFs basados en triggers
export const PDF_TRIGGER_MESSAGES = {
  // Mensajes específicos por PDF - USAR LITERALMENTE
  byPDF: {
    // RESET
    'pdf-reset-marco': 'Si te ayuda entender mejor esta fase, aquí tienes un texto breve.',
    // NUTRIR
    'pdf-nutrir-marco': 'Si prefieres leerlo con calma, aquí tienes un texto breve.',
    'pdf-nutrir-alimentos': 'Si ahora mismo la comida te genera dudas, aquí hay una orientación sencilla.',
    // ACTIVAR
    'pdf-activar-marco': 'Si te sirve, aquí hay un texto breve sobre cómo ajustar esta fase.',
    // SOSTENER
    'pdf-sostener-marco': 'Este texto es solo si lo necesitas.',
    'pdf-sostener-sintomas': 'A veces el cuerpo pide ajuste.\nSi te ayuda, aquí hay un texto breve.',
  } as Record<string, string>,
  // Fallbacks genéricos (solo si no hay mensaje específico)
  userAction: {
    question: 'Tengo una pregunta',
  },
  behaviorTriggered: {
    available: 'Disponible para ti',
  },
  restrictions: {
    // RESTRICCIONES ESTRICTAS:
    // - No mostrar PDFs como pasos obligatorios
    // - No usar lenguaje de recomendación ("te recomendamos…")
    // - No explicar por qué aparece un PDF
    // - No anticipar problemas
    // - No registrar que el PDF fue abierto como métrica
    noPressure: 'Sin presión. Si no lo necesitas ahora, estará aquí.',
    noExplanation: 'El sistema te acompaña sin anticipar.',
  }
};

// Helper para obtener el mensaje específico de un PDF
export function getPDFTriggerMessage(pdfId: string): string {
  return PDF_TRIGGER_MESSAGES.byPDF[pdfId] || PDF_TRIGGER_MESSAGES.behaviorTriggered.available;
}

// ============================================================================
// MÓDULOS DE PROGRAMA (Objetivos específicos - Escalable)
// ============================================================================
// 
// MÓDULOS INICIALES:
// 1. WEIGHT - Control de Peso
// 2. METABOLIC - Regulación Metabólica  
// 3. WELLBEING - Bienestar Sistémico
//
// Los módulos no cambian la estructura del sistema (las 4 fases siguen siendo universales).
// Solo cambian el contexto, recursos y copy según el objetivo del usuario.
// Los módulos NO son diagnósticos médicos. Son objetivos de bienestar.
// ============================================================================

export type ProgramModuleId = 'WEIGHT' | 'METABOLIC' | 'WELLBEING';

export interface ProgramModuleConfig {
  id: ProgramModuleId;
  name: string;
  fullName: string;
  description: string;
  // Las 4 fases son compartidas, pero cada módulo tiene copy específico
  phaseContext: {
    RESET: string;
    NUTRIR: string;
    ACTIVAR: string;
    SOSTENER: string;
  };
  // Mensajes específicos del módulo
  welcomeContext: string;
  // Recursos específicos (para futuro)
  resourceTags?: string[];
}

export const PROGRAM_MODULES: Record<ProgramModuleId, ProgramModuleConfig> = {
  WEIGHT: {
    id: 'WEIGHT',
    name: 'Control de peso',
    fullName: 'EquilibraNatura — Control de Peso',
    description: 'Un proceso natural para ayudar al cuerpo a recuperar su equilibrio metabólico y favorecer una regulación saludable del peso.',
    phaseContext: {
      RESET: 'Preparar el terreno para que tu metabolismo pueda regularse sin presión.',
      NUTRIR: 'Restaurar nutrientes y estabilizar energía para un metabolismo equilibrado.',
      ACTIVAR: 'Estimular suavemente la vitalidad y el movimiento natural del cuerpo.',
      SOSTENER: 'Mantener el equilibrio alcanzado sin rigidez ni restricción.',
    },
    welcomeContext: 'Este espacio está centrado en regular tu peso desde el equilibrio interno, no desde la restricción ni la exigencia.',
    resourceTags: ['peso', 'metabolismo', 'nutricion'],
  },
  METABOLIC: {
    id: 'METABOLIC',
    name: 'Regulación metabólica',
    fullName: 'EquilibraNatura — Regulación Metabólica',
    description: 'Un acompañamiento natural orientado a mejorar la regulación metabólica y apoyar el equilibrio del azúcar en sangre.',
    phaseContext: {
      RESET: 'Reducir la carga metabólica y dar descanso a tu sistema de regulación.',
      NUTRIR: 'Aportar nutrientes que apoyan la sensibilidad a la insulina y estabilizan la energía.',
      ACTIVAR: 'Estimular suavemente el metabolismo para mejorar la utilización de energía.',
      SOSTENER: 'Mantener hábitos que favorecen un metabolismo equilibrado.',
    },
    welcomeContext: 'Este espacio está centrado en acompañar la regulación de tu metabolismo desde el respeto a tu ritmo.',
    resourceTags: ['glucosa', 'metabolismo', 'insulina', 'energia'],
  },
  WELLBEING: {
    id: 'WELLBEING',
    name: 'Bienestar sistémico',
    fullName: 'EquilibraNatura — Bienestar Sistémico',
    description: 'Un proceso integral para recuperar energía, equilibrio y bienestar general.',
    phaseContext: {
      RESET: 'Preparar el terreno para que tu cuerpo pueda encontrar su equilibrio natural.',
      NUTRIR: 'Restaurar nutrientes esenciales y estabilizar la energía diaria.',
      ACTIVAR: 'Estimular suavemente la vitalidad y la conexión cuerpo-mente.',
      SOSTENER: 'Mantener el bienestar alcanzado integrando hábitos sostenibles.',
    },
    welcomeContext: 'Este espacio está centrado en acompañar a tu cuerpo hacia un estado de mayor vitalidad y equilibrio.',
    resourceTags: ['bienestar', 'energia', 'vitalidad'],
  },
};

// Helper para obtener configuración de módulo
export function getModuleConfig(moduleId: ProgramModuleId): ProgramModuleConfig {
  return PROGRAM_MODULES[moduleId] || PROGRAM_MODULES.WELLBEING;
}

// Helper para obtener contexto de fase según módulo
export function getModulePhaseContext(moduleId: ProgramModuleId, phase: string): string {
  const module = PROGRAM_MODULES[moduleId];
  if (!module) return '';
  return module.phaseContext[phase as keyof typeof module.phaseContext] || '';
}

// Helper para obtener mensaje de bienvenida del módulo
export function getModuleWelcomeContext(moduleId: ProgramModuleId): string {
  const module = PROGRAM_MODULES[moduleId];
  return module?.welcomeContext || PROGRAM_MODULES.WELLBEING.welcomeContext;
}

// Lista de módulos disponibles para selector
export const AVAILABLE_MODULES = Object.values(PROGRAM_MODULES).map(m => ({
  id: m.id,
  name: m.name,
  description: m.description,
}));