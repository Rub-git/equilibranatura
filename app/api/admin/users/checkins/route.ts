import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";
import { analyzePatterns } from "@/lib/checkin-logic";
import { canViewIndividualData, detectSoftAlerts, shouldReceiveAlerts } from "@/lib/accompaniment-levels";

// GET - Obtener check-ins de un usuario específico (para admin)
// IMPORTANTE: Respeta los niveles de acompañamiento
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    // Verificar que es admin
    const admin = await prisma.user.findUnique({
      where: { id: session.user.id }
    });

    if (admin?.role !== "ADMIN") {
      return NextResponse.json({ error: "Acceso denegado" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const limit = parseInt(searchParams.get("limit") || "30");

    if (!userId) {
      return NextResponse.json(
        { error: "userId es requerido" },
        { status: 400 }
      );
    }

    // Verificar que el usuario existe
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        programType: true,
        currentPhase: true
      }
    });

    if (!user) {
      return NextResponse.json(
        { error: "Usuario no encontrado" },
        { status: 404 }
      );
    }

    // VERIFICAR PERMISOS SEGÚN NIVEL DE ACOMPAÑAMIENTO
    // GRUPAL: NO puede ver datos individuales
    if (!canViewIndividualData(user.programType)) {
      return NextResponse.json({ 
        user: {
          id: user.id,
          name: user.name,
          programType: user.programType,
          currentPhase: user.currentPhase
        },
        checkIns: [],
        patterns: null,
        totalCount: 0,
        accessLevel: 'GRUPAL',
        message: 'Este usuario tiene nivel Grupal. Solo puedes ver estadísticas agregadas del grupo.'
      });
    }

    const checkIns = await prisma.dailyCheckIn.findMany({
      where: {
        userId: userId
      },
      orderBy: {
        checkInDate: "desc"
      },
      take: limit
    });

    // Analizar patrones
    const patterns = analyzePatterns(checkIns);

    // ALERTAS SUAVES - Solo para Premium
    let softAlerts: any[] = [];
    if (shouldReceiveAlerts(user.programType) && checkIns.length > 0) {
      const detectedAlerts = detectSoftAlerts(checkIns);
      
      // Guardar alertas nuevas si se detectan
      for (const alert of detectedAlerts) {
        const existingAlert = await prisma.softAlert.findFirst({
          where: {
            userId: userId,
            alertType: alert.type,
            status: { in: ['ACTIVE', 'ACKNOWLEDGED'] }
          }
        });

        if (!existingAlert) {
          await prisma.softAlert.create({
            data: {
              userId: userId,
              alertType: alert.type,
              description: alert.description,
              daysCount: alert.daysCount
            }
          });
        }
      }

      // Obtener alertas activas
      softAlerts = await prisma.softAlert.findMany({
        where: {
          userId: userId,
          status: { in: ['ACTIVE', 'ACKNOWLEDGED'] }
        },
        orderBy: { createdAt: 'desc' }
      });
    }

    return NextResponse.json({ 
      user,
      checkIns,
      patterns,
      totalCount: checkIns.length,
      accessLevel: user.programType,
      softAlerts: shouldReceiveAlerts(user.programType) ? softAlerts : undefined
    });
  } catch (error) {
    console.error("Error obteniendo check-ins del usuario:", error);
    return NextResponse.json(
      { error: "Error al obtener check-ins" },
      { status: 500 }
    );
  }
}
