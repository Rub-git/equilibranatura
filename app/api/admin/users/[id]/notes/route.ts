import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";
import { canAddFacilitatorNotes } from "@/lib/accompaniment-levels";

// GET - Obtener notas del facilitador para un usuario (Solo Premium)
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
    if (!canAddFacilitatorNotes(user.programType)) {
      return NextResponse.json(
        { error: "Las notas del facilitador solo están disponibles para usuarios Premium" },
        { status: 403 }
      );
    }

    const notes = await prisma.facilitatorNote.findMany({
      where: { userId: params.id },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ notes });
  } catch (error) {
    console.error("Error obteniendo notas:", error);
    return NextResponse.json({ error: "Error al obtener notas" }, { status: 500 });
  }
}

// POST - Añadir nota del facilitador (Solo Premium)
export async function POST(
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
    if (!canAddFacilitatorNotes(user.programType)) {
      return NextResponse.json(
        { error: "Las notas del facilitador solo están disponibles para usuarios Premium" },
        { status: 403 }
      );
    }

    const { content } = await request.json();

    if (!content?.trim()) {
      return NextResponse.json({ error: "El contenido es requerido" }, { status: 400 });
    }

    const note = await prisma.facilitatorNote.create({
      data: {
        userId: params.id,
        content: content.trim()
      }
    });

    return NextResponse.json({ note });
  } catch (error) {
    console.error("Error creando nota:", error);
    return NextResponse.json({ error: "Error al crear nota" }, { status: 500 });
  }
}
