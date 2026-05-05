export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import crypto from "crypto";

interface EvaluationAnswer {
  questionId: string;
  value: number;
}

interface EvaluationRequest {
  answers: EvaluationAnswer[];
  email?: string;
}

interface ObjectiveRequest {
  evaluationId: string;
  objective: string;
}

// Objetivos válidos (3 módulos iniciales)
const VALID_OBJECTIVES = [
  'WEIGHT',     // Control de peso
  'METABOLIC',  // Regulación metabólica
  'WELLBEING'   // Bienestar sistémico
];

// Módulos y sus preguntas
const MODULES = {
  carga: ['q1', 'q2', 'q3', 'q4', 'q5'],
  nutricion: ['q6', 'q7', 'q8', 'q9', 'q10'],
  activacion: ['q11', 'q12', 'q13', 'q14', 'q15'],
  regulacion: ['q16', 'q17', 'q18', 'q19', 'q20'],
};

// Preguntas inversas (donde 1 es bueno, 3 es malo) - hay que invertir para el cálculo
const INVERSE_QUESTIONS = ['q6', 'q9', 'q10', 'q11', 'q14', 'q18', 'q19', 'q20'];

// Calcula el IRO y los scores por módulo
function calculateIRO(answers: EvaluationAnswer[]) {
  const answerMap: Record<string, number> = {};
  answers.forEach(a => {
    answerMap[a.questionId] = a.value;
  });

  // Calcular score por módulo (normalizado a 0-100)
  const moduleScores: Record<string, number> = {};
  
  for (const [moduleName, questionIds] of Object.entries(MODULES)) {
    let moduleTotal = 0;
    
    for (const qId of questionIds) {
      let value = answerMap[qId] || 2; // Default a 2 si no hay respuesta
      
      // Invertir preguntas donde 1 = bueno (para que 3 siempre = bien regulado)
      if (INVERSE_QUESTIONS.includes(qId)) {
        value = 4 - value; // 1→3, 2→2, 3→1
      }
      
      moduleTotal += value;
    }
    
    // Normalizar: score va de 5 (peor) a 15 (mejor)
    // Convertir a porcentaje: (score - 5) / 10 * 100
    const pct = Math.round(((moduleTotal - 5) / 10) * 100);
    moduleScores[moduleName] = Math.max(0, Math.min(100, pct));
  }

  // IRO = promedio de los 4 módulos
  const iro = Math.round(
    (moduleScores.carga + moduleScores.nutricion + moduleScores.activacion + moduleScores.regulacion) / 4
  );

  // Determinar fase recomendada
  let recommendedPhase: string;
  let phaseTitle: string;
  let phaseMessage: string;

  if (iro <= 40) {
    recommendedPhase = 'RESET';
    phaseTitle = 'Fase recomendada: RESET';
    phaseMessage = 'Tu cuerpo muestra señales de sobrecarga. El primer paso es preparar el terreno y reducir carga, sin prisa.';
  } else if (iro <= 65) {
    recommendedPhase = 'NUTRIR';
    phaseTitle = 'Fase recomendada: NUTRIR';
    phaseMessage = 'Tu sistema puede beneficiarse de restaurar nutrientes y estabilizar energía, de forma progresiva.';
  } else if (iro <= 80) {
    recommendedPhase = 'ACTIVAR';
    phaseTitle = 'Fase recomendada: ACTIVAR';
    phaseMessage = 'Tu cuerpo parece listo para estimular vitalidad y circulación, sin forzar.';
  } else {
    recommendedPhase = 'SOSTENER';
    phaseTitle = 'Fase recomendada: SOSTENER';
    phaseMessage = 'Tu organismo muestra buena regulación. Esta fase busca mantener el equilibrio y prevenir recaídas.';
  }

  return {
    iro,
    moduleScores,
    recommendedPhase,
    phaseTitle,
    phaseMessage,
  };
}

export async function POST(request: Request) {
  try {
    const body: EvaluationRequest = await request.json();
    const { answers, email } = body;

    if (!answers || !Array.isArray(answers) || answers.length < 20) {
      return NextResponse.json(
        { error: "Se requieren las 20 respuestas" },
        { status: 400 }
      );
    }

    const result = calculateIRO(answers);

    // Hash de IP para estadísticas anónimas
    const forwarded = request.headers.get('x-forwarded-for');
    const ip = forwarded ? forwarded.split(',')[0] : 'unknown';
    const ipHash = crypto.createHash('sha256').update(ip + new Date().toDateString()).digest('hex').substring(0, 16);

    // Guardar en base de datos
    const evaluation = await prisma.evaluation.create({
      data: {
        email: email || null,
        answers: JSON.stringify(answers),
        moduleScores: JSON.stringify(result.moduleScores),
        iro: result.iro,
        recommendedPhase: result.recommendedPhase,
        ipHash,
        userAgent: request.headers.get('user-agent') || null,
      },
    });

    return NextResponse.json({
      success: true,
      evaluationId: evaluation.id,
      result: {
        iro: result.iro,
        moduleScores: result.moduleScores,
        recommendedPhase: result.recommendedPhase,
        phaseTitle: result.phaseTitle,
        phaseMessage: result.phaseMessage,
      },
    });
  } catch (error) {
    console.error("Evaluation error:", error);
    return NextResponse.json(
      { error: "Error al procesar la evaluación" },
      { status: 500 }
    );
  }
}

// PATCH para actualizar objetivo seleccionado
export async function PATCH(request: Request) {
  try {
    const body: ObjectiveRequest = await request.json();
    const { evaluationId, objective } = body;

    if (!evaluationId || !objective) {
      return NextResponse.json(
        { error: "Se requiere evaluationId y objective" },
        { status: 400 }
      );
    }

    if (!VALID_OBJECTIVES.includes(objective)) {
      return NextResponse.json(
        { error: "Objetivo no válido" },
        { status: 400 }
      );
    }

    await prisma.evaluation.update({
      where: { id: evaluationId },
      data: { selectedObjective: objective },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Objective update error:", error);
    return NextResponse.json(
      { error: "Error al guardar objetivo" },
      { status: 500 }
    );
  }
}

// GET para estadísticas admin
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const stats = searchParams.get('stats');

    if (stats === 'true') {
      const totalEvaluations = await prisma.evaluation.count();
      const phaseDistribution = await prisma.evaluation.groupBy({
        by: ['recommendedPhase'],
        _count: true,
      });
      const avgIRO = await prisma.evaluation.aggregate({
        _avg: { iro: true },
      });

      return NextResponse.json({
        total: totalEvaluations,
        phaseDistribution,
        averageIRO: avgIRO._avg.iro,
      });
    }

    return NextResponse.json({ message: "Use ?stats=true para obtener estadísticas" });
  } catch (error) {
    console.error("Stats error:", error);
    return NextResponse.json({ error: "Error al obtener estadísticas" }, { status: 500 });
  }
}
