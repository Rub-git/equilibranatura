export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";
import { ProgramType } from "@prisma/client";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { programType } = await request.json();

    if (!programType || !Object.values(['GRUPAL', 'INDIVIDUAL', 'PREMIUM']).includes(programType)) {
      return NextResponse.json({ error: "Tipo de programa inválido" }, { status: 400 });
    }

    const user = await prisma.user.update({
      where: { id: session.user.id },
      data: { programType: programType as ProgramType },
    });

    return NextResponse.json({ success: true, programType: user.programType });
  } catch (error) {
    console.error("Select program error:", error);
    return NextResponse.json({ error: "Error al seleccionar programa" }, { status: 500 });
  }
}
