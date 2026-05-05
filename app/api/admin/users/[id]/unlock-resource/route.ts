export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";

// Desbloquear un recurso manualmente para un usuario
export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    const userId = params.id;
    const data = await request.json();
    const { resourceId, reason } = data;

    if (!resourceId) {
      return NextResponse.json({ error: "resourceId requerido" }, { status: 400 });
    }

    // Verificar que el usuario existe
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json({ error: "Usuario no encontrado" }, { status: 404 });
    }

    // Crear o actualizar el desbloqueo
    const unlock = await prisma.resourceUnlock.upsert({
      where: {
        userId_resourceId: {
          userId,
          resourceId,
        },
      },
      update: {
        reason: reason || null,
        unlockedBy: session.user.id,
      },
      create: {
        userId,
        resourceId,
        unlockedBy: session.user.id,
        reason: reason || null,
      },
    });

    return NextResponse.json({ 
      success: true, 
      unlock,
      message: `Recurso ${resourceId} desbloqueado para ${user.email}` 
    });
  } catch (error) {
    console.error("Unlock resource error:", error);
    return NextResponse.json({ error: "Error al desbloquear recurso" }, { status: 500 });
  }
}

// Obtener recursos desbloqueados de un usuario
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    const userId = params.id;

    const unlocks = await prisma.resourceUnlock.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(unlocks);
  } catch (error) {
    console.error("Get unlocks error:", error);
    return NextResponse.json({ error: "Error al obtener desbloqueos" }, { status: 500 });
  }
}

// Eliminar un desbloqueo manual
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const resourceId = searchParams.get('resourceId');
    const userId = params.id;

    if (!resourceId) {
      return NextResponse.json({ error: "resourceId requerido" }, { status: 400 });
    }

    await prisma.resourceUnlock.delete({
      where: {
        userId_resourceId: {
          userId,
          resourceId,
        },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete unlock error:", error);
    return NextResponse.json({ error: "Error al eliminar desbloqueo" }, { status: 500 });
  }
}
