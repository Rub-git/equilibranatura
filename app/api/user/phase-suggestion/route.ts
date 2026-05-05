export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";
import { analyzePhaseTransition, analyzeResetAdaptation } from "@/lib/phase-transition";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        currentPhase: true,
        phaseStartedAt: true,
      },
    });

    if (!user || !user.currentPhase) {
      return NextResponse.json({ 
        phaseSuggestion: null,
        resetAdaptation: null,
      });
    }

    // Obtener check-ins de los últimos 14 días
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

    const checkIns = await prisma.dailyCheckIn.findMany({
      where: {
        userId: session.user.id,
        createdAt: { gte: fourteenDaysAgo },
      },
      select: {
        energyLevel: true,
        stressLevel: true,
        capacityLevel: true,
        bodyState: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    // Analizar sugerencia de transición de fase
    const phaseSuggestion = analyzePhaseTransition(
      checkIns,
      user.currentPhase,
      user.phaseStartedAt
    );

    // Analizar adaptación RESET
    const resetAdaptation = analyzeResetAdaptation(
      checkIns,
      user.phaseStartedAt,
      user.currentPhase
    );

    return NextResponse.json({
      phaseSuggestion,
      resetAdaptation,
      currentPhase: user.currentPhase,
      phaseStartedAt: user.phaseStartedAt,
    });
  } catch (error) {
    console.error("Phase suggestion error:", error);
    return NextResponse.json(
      { error: "Error al obtener sugerencias" },
      { status: 500 }
    );
  }
}
