export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    const [totalUsers, activeUsers, completedPayments, pendingPayments] = await Promise.all([
      prisma.user.count({ where: { role: "USER" } }),
      prisma.user.count({ where: { role: "USER", status: "ACTIVE", hasPaid: true } }),
      prisma.payment.count({ where: { status: "COMPLETED" } }),
      prisma.payment.count({ where: { status: "PENDING" } }),
    ]);

    const revenueResult = await prisma.payment.aggregate({
      where: { status: "COMPLETED" },
      _sum: { amount: true },
    });

    const programCounts = await prisma.user.groupBy({
      by: ['programType'],
      where: { role: "USER", programType: { not: null } },
      _count: true,
    });

    const phaseCounts = await prisma.user.groupBy({
      by: ['currentPhase'],
      where: { role: "USER", currentPhase: { not: null } },
      _count: true,
    });

    return NextResponse.json({
      totalUsers,
      activeUsers,
      completedPayments,
      pendingPayments,
      totalRevenue: revenueResult._sum.amount || 0,
      programCounts,
      phaseCounts,
    });
  } catch (error) {
    console.error("Stats error:", error);
    return NextResponse.json({ error: "Error al obtener estadísticas" }, { status: 500 });
  }
}
