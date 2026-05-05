export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";
import { getFileUrl } from "@/lib/s3";
import { 
  evaluatePDFTriggers, 
  PDF_TRIGGER_CONFIG, 
  getUserActionPDFs,
  type TriggerContext 
} from "@/lib/system-config";

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const phase = searchParams.get('phase');

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user?.hasPaid || !user?.currentPhase) {
      return NextResponse.json({ error: "Acceso no disponible" }, { status: 403 });
    }

    const currentPhase = phase || user.currentPhase;
    const whereClause = { phase: currentPhase as any };

    // Obtener recursos base
    const resources = await prisma.resource.findMany({
      where: whereClause,
      orderBy: { order: 'asc' },
    });

    // Obtener datos para evaluar triggers
    const [interactions, checkIns, manualUnlocks] = await Promise.all([
      prisma.userInteraction.findMany({
        where: { userId: session.user.id },
        orderBy: { createdAt: 'desc' },
        take: 100,
      }),
      prisma.dailyCheckIn.findMany({
        where: { userId: session.user.id },
        orderBy: { createdAt: 'desc' },
        take: 30,
      }),
      prisma.resourceUnlock.findMany({
        where: { userId: session.user.id },
      }),
    ]);

    // Contar entradas a la fase actual
    const phaseEntries = interactions.filter(
      i => i.interactionType === 'PHASE_ENTERED' && i.phase === currentPhase
    );
    const isFirstPhaseEntry = phaseEntries.length === 0;

    // Construir contexto para evaluación de triggers
    const triggerContext: TriggerContext = {
      userId: session.user.id,
      currentPhase: currentPhase,
      previousPhase: undefined, // Se podría obtener del historial de fases
      interactions: interactions.map(i => ({
        interactionType: i.interactionType,
        phase: i.phase || undefined,
        resourceId: i.resourceId || undefined,
        createdAt: i.createdAt,
      })),
      checkIns: checkIns.map(c => ({
        energyLevel: c.energyLevel,
        capacityLevel: c.capacityLevel,
        createdAt: c.createdAt,
      })),
      manualUnlocks: manualUnlocks.map(u => ({
        resourceId: u.resourceId,
      })),
      isFirstPhaseEntry,
      phaseEntriesCount: phaseEntries.length,
    };

    // Evaluar qué PDFs deben mostrarse
    const triggeredPDFs = evaluatePDFTriggers(triggerContext);

    // Obtener acciones de usuario disponibles para la fase
    const userActionPDFs = getUserActionPDFs(currentPhase);

    // Procesar recursos con lógica de visibilidad dinámica
    const resourcesWithVisibility = await Promise.all(
      resources.map(async (resource) => {
        let dynamicVisibility = resource.visibility;
        let isTriggered = false;
        let triggerType: string | null = null;
        let triggerId: string | null = null;

        // Si es un PDF, verificar si debe mostrarse según triggers
        if (resource.type === 'PDF') {
          const titleLower = resource.title.toLowerCase();
          
          // Buscar si este PDF coincide con algún trigger
          for (const config of PDF_TRIGGER_CONFIG) {
            if (config.phase !== currentPhase) continue;
            
            const patterns = config.titlePattern.split('|');
            const matchesPattern = patterns.some(p => titleLower.includes(p.toLowerCase()));
            
            if (matchesPattern) {
              // Verificar si el trigger está activo
              if (triggeredPDFs.includes(config.id)) {
                isTriggered = true;
                triggerType = config.triggerType;
                triggerId = config.id;
                // PDFs con trigger activo se muestran como SECONDARY (apoyo)
                dynamicVisibility = 'SECONDARY';
              } else {
                // PDFs sin trigger activo permanecen ocultos
                dynamicVisibility = 'HIDDEN';
              }
              break;
            }
          }
        }

        // Generar URL firmada si es necesario
        let fileUrl = resource.fileUrl;
        if (resource.cloudPath) {
          fileUrl = await getFileUrl(resource.cloudPath, resource.isPublic);
        }

        return {
          ...resource,
          fileUrl,
          visibility: dynamicVisibility,
          isTriggered,
          triggerType,
          triggerId,
        };
      })
    );

    // Agregar información de acciones disponibles para el usuario
    const userActions = userActionPDFs.map(config => ({
      id: config.id,
      label: config.userActionLabel,
      phase: config.phase,
      isRequested: interactions.some(
        i => i.interactionType === 'RESOURCE_REQUESTED' && i.phase === config.phase
      ),
    }));

    return NextResponse.json({
      resources: resourcesWithVisibility,
      userActions,
      triggerContext: {
        isFirstPhaseEntry,
        phaseEntriesCount: phaseEntries.length,
        hasVideoViewed: interactions.some(
          i => i.interactionType === 'VIDEO_VIEWED' && i.phase === currentPhase
        ),
      },
    });
  } catch (error) {
    console.error("Get resources error:", error);
    return NextResponse.json({ error: "Error al obtener recursos" }, { status: 500 });
  }
}
