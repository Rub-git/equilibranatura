import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";
import { generateCheckInResult } from "@/lib/checkin-logic";

// GET - Obtener el check-in de hoy (si existe)
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    // Obtener fecha de hoy (sin hora)
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const checkIn = await prisma.dailyCheckIn.findUnique({
      where: {
        userId_checkInDate: {
          userId: session.user.id,
          checkInDate: today
        }
      }
    });

    return NextResponse.json({ 
      checkIn,
      hasCheckedInToday: !!checkIn
    });
  } catch (error) {
    console.error("Error obteniendo check-in:", error);
    return NextResponse.json(
      { error: "Error al obtener check-in" },
      { status: 500 }
    );
  }
}

// POST - Crear check-in de hoy
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await request.json();
    const { energyLevel, stressLevel, bodyState, emotionalState } = body;

    // Validaciones
    if (!energyLevel || !stressLevel || !bodyState || !emotionalState) {
      return NextResponse.json(
        { error: "Todos los campos son requeridos" },
        { status: 400 }
      );
    }

    // Validar rangos
    if (energyLevel < 1 || energyLevel > 5 ||
        stressLevel < 1 || stressLevel > 5 ||
        emotionalState < 1 || emotionalState > 5) {
      return NextResponse.json(
        { error: "Los niveles deben estar entre 1 y 5" },
        { status: 400 }
      );
    }

    // Validar estado corporal
    const validBodyStates = ['LIGERO', 'CARGADO', 'DOLOR', 'INFLAMACION'];
    if (!validBodyStates.includes(bodyState)) {
      return NextResponse.json(
        { error: "Estado corporal inválido" },
        { status: 400 }
      );
    }

    // Obtener fecha de hoy (sin hora)
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Verificar si ya existe check-in de hoy
    const existingCheckIn = await prisma.dailyCheckIn.findUnique({
      where: {
        userId_checkInDate: {
          userId: session.user.id,
          checkInDate: today
        }
      }
    });

    if (existingCheckIn) {
      return NextResponse.json(
        { error: "Ya completaste tu check-in de hoy", checkIn: existingCheckIn },
        { status: 400 }
      );
    }

    // Generar resultado adaptativo
    const result = generateCheckInResult({
      energyLevel,
      stressLevel,
      bodyState,
      emotionalState
    });

    // Crear check-in
    const checkIn = await prisma.dailyCheckIn.create({
      data: {
        userId: session.user.id,
        checkInDate: today,
        energyLevel,
        stressLevel,
        bodyState,
        emotionalState,
        capacityLevel: result.capacityLevel,
        regulatorMessage: result.regulatorMessage,
        suggestion: result.suggestion
      }
    });

    return NextResponse.json({ checkIn }, { status: 201 });
  } catch (error) {
    console.error("Error creando check-in:", error);
    return NextResponse.json(
      { error: "Error al crear check-in" },
      { status: 500 }
    );
  }
}
