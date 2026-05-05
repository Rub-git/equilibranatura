export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";
import { ResourceType, ProgramPhase, ResourceVisibility } from "@prisma/client";

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const phase = searchParams.get('phase');

    const where = phase ? { phase: phase as ProgramPhase } : {};

    const resources = await prisma.resource.findMany({
      where,
      orderBy: [{ phase: 'asc' }, { order: 'asc' }],
    });

    return NextResponse.json(resources);
  } catch (error) {
    console.error("Get resources error:", error);
    return NextResponse.json({ error: "Error al obtener recursos" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    const data = await request.json();
    const { title, description, type, phase, fileUrl, cloudPath, isPublic, order, visibility } = data;

    if (!title || !type || !phase || !fileUrl) {
      return NextResponse.json({ error: "Campos requeridos faltantes" }, { status: 400 });
    }

    const resource = await prisma.resource.create({
      data: {
        title,
        description: description || null,
        type: type as ResourceType,
        phase: phase as ProgramPhase,
        fileUrl,
        cloudPath: cloudPath || null,
        isPublic: isPublic || false,
        visibility: (visibility as ResourceVisibility) || 'PRIMARY',
        order: order || 0,
      },
    });

    return NextResponse.json(resource);
  } catch (error) {
    console.error("Create resource error:", error);
    return NextResponse.json({ error: "Error al crear recurso" }, { status: 500 });
  }
}
