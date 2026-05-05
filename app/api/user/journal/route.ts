export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const entries = await prisma.journalEntry.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(entries);
  } catch (error) {
    console.error("Get journal error:", error);
    return NextResponse.json({ error: "Error al obtener diario" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { content } = await request.json();

    if (!content?.trim()) {
      return NextResponse.json({ error: "El contenido es requerido" }, { status: 400 });
    }

    const entry = await prisma.journalEntry.create({
      data: {
        userId: session.user.id,
        content,
      },
    });

    return NextResponse.json(entry);
  } catch (error) {
    console.error("Create journal error:", error);
    return NextResponse.json({ error: "Error al crear entrada" }, { status: 500 });
  }
}
