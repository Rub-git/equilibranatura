export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";
import { deleteFile } from "@/lib/s3";

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    const resource = await prisma.resource.findUnique({
      where: { id: params.id },
    });

    if (!resource) {
      return NextResponse.json({ error: "Recurso no encontrado" }, { status: 404 });
    }

    // Delete from S3 if cloudPath exists
    if (resource.cloudPath) {
      try {
        await deleteFile(resource.cloudPath);
      } catch (e) {
        console.error("S3 delete error:", e);
      }
    }

    await prisma.resource.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete resource error:", error);
    return NextResponse.json({ error: "Error al eliminar recurso" }, { status: 500 });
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

    const resource = await prisma.resource.update({
      where: { id: params.id },
      data,
    });

    return NextResponse.json(resource);
  } catch (error) {
    console.error("Update resource error:", error);
    return NextResponse.json({ error: "Error al actualizar recurso" }, { status: 500 });
  }
}
