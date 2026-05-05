import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";
import { shouldReceiveAlerts } from "@/lib/accompaniment-levels";

// GET - Obtener alertas suaves de un usuario (Solo Premium)
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    // Verificar usuario y su nivel
    const user = await prisma.user.findUnique({
      where: { id: params.id },
      select: { programType: true }
    });

    if (!user) {
      return NextResponse.json({ error: "Usuario no encontrado" }, { status: 404 });
    }

    // Verificar permiso según nivel
    if (!shouldReceiveAlerts(user.programType)) {
      return NextResponse.json(
        { error: "Las alertas solo están disponibles para usuarios Premium" },
        { status: 403 }
      );
    }

    const alerts = await prisma.softAlert.findMany({
      where: { userId: params.id },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ alerts });
  } catch (error) {
    console.error("Error obteniendo alertas:", error);
    return NextResponse.json({ error: "Error al obtener alertas" }, { status: 500 });
  }
}

// PATCH - Actualizar estado de una alerta (marcar como vista/resuelta)
export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    const { alertId, status } = await request.json();

    if (!alertId || !status) {
      return NextResponse.json({ error: "alertId y status son requeridos" }, { status: 400 });
    }

    if (!['ACKNOWLEDGED', 'RESOLVED'].includes(status)) {
      return NextResponse.json({ error: "Estado inválido" }, { status: 400 });
    }

    const alert = await prisma.softAlert.update({
      where: { id: alertId },
      data: {
        status,
        resolvedAt: status === 'RESOLVED' ? new Date() : null
      }
    });

    return NextResponse.json({ alert });
  } catch (error) {
    console.error("Error actualizando alerta:", error);
    return NextResponse.json({ error: "Error al actualizar alerta" }, { status: 500 });
  }
}
