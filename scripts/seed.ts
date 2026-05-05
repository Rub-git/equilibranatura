import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Create admin user
  const adminPassword = await bcrypt.hash("johndoe123", 10);
  const admin = await prisma.user.upsert({
    where: { email: "john@doe.com" },
    update: {},
    create: {
      name: "Administrador",
      email: "john@doe.com",
      password: adminPassword,
      role: "ADMIN",
      status: "ACTIVE",
    },
  });
  console.log("Admin user created:", admin.email);

  // Create sample resources for each phase
  const sampleResources = [
    {
      title: "Guía de Bienvenida",
      description: "Información inicial sobre el programa y cómo aprovechar al máximo tu proceso.",
      type: "PDF" as const,
      phase: "RESET" as const,
      fileUrl: "https://example.com/guia-bienvenida.pdf",
      order: 1,
    },
    {
      title: "Meditación de Inicio",
      description: "Audio guía para conectar con tu intención.",
      type: "AUDIO" as const,
      phase: "RESET" as const,
      fileUrl: "https://example.com/meditacion-inicio.mp3",
      order: 2,
    },
    {
      title: "Plan de Activación",
      description: "Documento con las estrategias de la fase de activación.",
      type: "PDF" as const,
      phase: "NUTRIR" as const,
      fileUrl: "https://example.com/plan-activacion.pdf",
      order: 1,
    },
    {
      title: "Video: Principios Básicos",
      description: "Entendiendo los fundamentos del cambio sostenible.",
      type: "VIDEO" as const,
      phase: "NUTRIR" as const,
      fileUrl: "https://example.com/video-principios.mp4",
      order: 2,
    },
    {
      title: "Guía de Consolidación",
      description: "Cómo mantener y fortalecer tus nuevos hábitos.",
      type: "PDF" as const,
      phase: "ACTIVAR" as const,
      fileUrl: "https://example.com/guia-consolidacion.pdf",
      order: 1,
    },
    {
      title: "Plan de Mantenimiento",
      description: "Estrategias para la autonomía a largo plazo.",
      type: "PDF" as const,
      phase: "SOSTENER" as const,
      fileUrl: "https://example.com/plan-mantenimiento.pdf",
      order: 1,
    },
  ];

  for (const resource of sampleResources) {
    await prisma.resource.upsert({
      where: { id: `seed-${resource.title.toLowerCase().replace(/\s+/g, '-')}` },
      update: resource,
      create: {
        id: `seed-${resource.title.toLowerCase().replace(/\s+/g, '-')}`,
        ...resource,
      },
    });
  }
  console.log("Sample resources created");

  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
