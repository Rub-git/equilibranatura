export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";
import { 
  canViewIndividualData, 
  canViewJournal, 
  canAddFacilitatorNotes,
  shouldReceiveAlerts,
  getPermissionsForProgram 
} from "@/lib/accompaniment-levels";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    const user = await prisma.user.findUnique({
      where: { id: params.id },
      include: {
        healthForm: true,
        payments: { orderBy: { createdAt: 'desc' } },
        journalEntries: { orderBy: { createdAt: 'desc' }, take: 10 },
        messages: { orderBy: { createdAt: 'desc' }, take: 20 },
        facilitatorNotes: { orderBy: { createdAt: 'desc' }, take: 5 },
        softAlerts: { 
          where: { status: { in: ['ACTIVE', 'ACKNOWLEDGED'] } },
          orderBy: { createdAt: 'desc' } 
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "Usuario no encontrado" }, { status: 404 });
    }

    const { password, ...userWithoutPassword } = user;
    
    // Obtener permisos según nivel de acompañamiento
    const permissions = getPermissionsForProgram(user.programType);
    
    // Filtrar datos según el nivel
    const filteredUser = {
      ...userWithoutPassword,
      // GRUPAL: No ve diario individual
      journalEntries: canViewJournal(user.programType) ? userWithoutPassword.journalEntries : [],
      // Solo PREMIUM: Ve notas del facilitador y alertas
      facilitatorNotes: canAddFacilitatorNotes(user.programType) ? userWithoutPassword.facilitatorNotes : [],
      softAlerts: shouldReceiveAlerts(user.programType) ? userWithoutPassword.softAlerts : [],
      // Incluir permisos para el frontend
      _permissions: permissions,
      _accessLevel: user.programType || 'GRUPAL'
    };

    return NextResponse.json(filteredUser);
  } catch (error) {
    console.error("Get user error:", error);
    return NextResponse.json({ error: "Error al obtener usuario" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    const data = await request.json();
    const { status, currentPhase, allowThreePayments } = data;

    const updateData: any = {};
    if (status !== undefined) updateData.status = status;
    if (currentPhase !== undefined) updateData.currentPhase = currentPhase;
    if (allowThreePayments !== undefined) updateData.allowThreePayments = allowThreePayments;

    const user = await prisma.user.update({
      where: { id: params.id },
      data: updateData,
    });

    const { password, ...userWithoutPassword } = user;
    return NextResponse.json(userWithoutPassword);
  } catch (error) {
    console.error("Update user error:", error);
    return NextResponse.json({ error: "Error al actualizar usuario" }, { status: 500 });
  }
}
