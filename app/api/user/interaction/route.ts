export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";
import { ProgramPhase } from "@prisma/client";

// Registrar una interacción del usuario
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const data = await request.json();
    const { interactionType, resourceId, phase, metadata } = data;

    if (!interactionType) {
      return NextResponse.json({ error: "Tipo de interacción requerido" }, { status: 400 });
    }

    // Validar tipos de interacción permitidos
    const validTypes = ['VIDEO_VIEWED', 'PHASE_ENTERED', 'RESOURCE_REQUESTED', 'CHECKIN_COMPLETED'];
    if (!validTypes.includes(interactionType)) {
      return NextResponse.json({ error: "Tipo de interacción no válido" }, { status: 400 });
    }

    const interaction = await prisma.userInteraction.create({
      data: {
        userId: session.user.id,
        interactionType,
        resourceId: resourceId || null,
        phase: phase as ProgramPhase || null,
        metadata: metadata ? JSON.stringify(metadata) : null,
      },
    });

    return NextResponse.json({ success: true, interaction });
  } catch (error) {
    console.error("Create interaction error:", error);
    return NextResponse.json({ error: "Error al registrar interacción" }, { status: 500 });
  }
}

// Obtener interacciones del usuario actual
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const interactionType = searchParams.get('type');
    const phase = searchParams.get('phase');

    const where: any = { userId: session.user.id };
    if (interactionType) where.interactionType = interactionType;
    if (phase) where.phase = phase;

    const interactions = await prisma.userInteraction.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return NextResponse.json(interactions);
  } catch (error) {
    console.error("Get interactions error:", error);
    return NextResponse.json({ error: "Error al obtener interacciones" }, { status: 500 });
  }
}
