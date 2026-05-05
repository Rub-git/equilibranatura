import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";
import { calculateAggregateStats } from "@/lib/accompaniment-levels";

// GET - Estadísticas agregadas del grupo (disponible para TODOS los niveles)
export async function GET() {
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

    // Contar usuarios totales y activos
    const totalUsers = await prisma.user.count({
      where: { role: 'USER' }
    });

    const activeUsers = await prisma.user.count({
      where: { 
        role: 'USER',
        status: 'ACTIVE',
        hasPaid: true
      }
    });

    // Obtener check-ins de los últimos 14 días para estadísticas
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

    const recentCheckIns = await prisma.dailyCheckIn.findMany({
      where: {
        checkInDate: {
          gte: fourteenDaysAgo
        }
      },
      select: {
        energyLevel: true,
        stressLevel: true,
        emotionalState: true,
        capacityLevel: true,
        bodyState: true,
        checkInDate: true
      }
    });

    // Calcular estadísticas agregadas (anonimizadas)
    const aggregateStats = calculateAggregateStats(
      recentCheckIns,
      totalUsers,
      activeUsers
    );

    // Estadísticas por tipo de programa (también anonimizadas)
    const usersByProgram = await prisma.user.groupBy({
      by: ['programType'],
      where: { role: 'USER', hasPaid: true },
      _count: true
    });

    // Estadísticas por fase
    const usersByPhase = await prisma.user.groupBy({
      by: ['currentPhase'],
      where: { role: 'USER', hasPaid: true },
      _count: true
    });

    // Actividad de check-ins (cuántos usuarios hicieron check-in en los últimos 7 días)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const activeCheckInUsers = await prisma.dailyCheckIn.groupBy({
      by: ['userId'],
      where: {
        checkInDate: {
          gte: sevenDaysAgo
        }
      }
    });

    return NextResponse.json({
      aggregate: aggregateStats,
      distribution: {
        byProgram: usersByProgram.reduce((acc, item) => {
          if (item.programType) {
            acc[item.programType] = item._count;
          }
          return acc;
        }, {} as Record<string, number>),
        byPhase: usersByPhase.reduce((acc, item) => {
          if (item.currentPhase) {
            acc[item.currentPhase] = item._count;
          }
          return acc;
        }, {} as Record<string, number>)
      },
      engagement: {
        usersWithCheckInsLast7Days: activeCheckInUsers.length,
        checkInRate: activeUsers > 0 
          ? Math.round((activeCheckInUsers.length / activeUsers) * 100) 
          : 0
      }
    });
  } catch (error) {
    console.error("Error obteniendo estadísticas agregadas:", error);
    return NextResponse.json(
      { error: "Error al obtener estadísticas" },
      { status: 500 }
    );
  }
}
