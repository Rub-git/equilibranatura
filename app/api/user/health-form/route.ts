export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";
import { DigestiveStatus } from "@prisma/client";
import { notifyAdminHealthFormCompleted } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const data = await request.json();

    const {
      age,
      healthHistory,
      currentSymptoms,
      energyLevel,
      stressLevel,
      digestiveStatus,
      expectations,
      previousTreatments,
      disclaimer,
    } = data;

    if (!age || !healthHistory || !currentSymptoms || !energyLevel || !stressLevel ||
        !digestiveStatus || !expectations || !previousTreatments || !disclaimer) {
      return NextResponse.json({ error: "Todos los campos son requeridos" }, { status: 400 });
    }

    const existingForm = await prisma.healthForm.findUnique({
      where: { userId: session.user.id },
    });

    let healthForm;
    if (existingForm) {
      healthForm = await prisma.healthForm.update({
        where: { userId: session.user.id },
        data: {
          age: parseInt(age),
          healthHistory,
          currentSymptoms,
          energyLevel: parseInt(energyLevel),
          stressLevel: parseInt(stressLevel),
          digestiveStatus: digestiveStatus as DigestiveStatus,
          expectations,
          previousTreatments,
          disclaimer: true,
        },
      });
    } else {
      healthForm = await prisma.healthForm.create({
        data: {
          userId: session.user.id,
          age: parseInt(age),
          healthHistory,
          currentSymptoms,
          energyLevel: parseInt(energyLevel),
          stressLevel: parseInt(stressLevel),
          digestiveStatus: digestiveStatus as DigestiveStatus,
          expectations,
          previousTreatments,
          disclaimer: true,
        },
      });
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data: { hasCompletedForm: true },
    });

    // Notify admin
    await notifyAdminHealthFormCompleted(session.user.name, session.user.email);

    return NextResponse.json({ success: true, healthForm });
  } catch (error) {
    console.error("Health form error:", error);
    return NextResponse.json({ error: "Error al guardar el formulario" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const healthForm = await prisma.healthForm.findUnique({
      where: { userId: session.user.id },
    });

    return NextResponse.json(healthForm);
  } catch (error) {
    console.error("Get health form error:", error);
    return NextResponse.json({ error: "Error al obtener formulario" }, { status: 500 });
  }
}
