import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";
import { analyzePatterns } from "@/lib/checkin-logic";

// GET - Obtener historial de check-ins del usuario
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "30");
    const includePatterns = searchParams.get("patterns") === "true";

    const checkIns = await prisma.dailyCheckIn.findMany({
      where: {
        userId: session.user.id
      },
      orderBy: {
        checkInDate: "desc"
      },
      take: limit
    });

    let patterns = null;
    if (includePatterns && checkIns.length > 0) {
      patterns = analyzePatterns(checkIns);
    }

    return NextResponse.json({ 
      checkIns,
      patterns,
      totalCount: checkIns.length
    });
  } catch (error) {
    console.error("Error obteniendo historial:", error);
    return NextResponse.json(
      { error: "Error al obtener historial" },
      { status: 500 }
    );
  }
}
