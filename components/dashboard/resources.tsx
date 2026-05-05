"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FileText, Video, Headphones, Download, ExternalLink, Folder, 
  BookOpen, ChevronDown, ChevronUp, Star, Heart, CheckSquare,
  HelpCircle, Play
} from "lucide-react";
import { Loading } from "@/components/ui/loading";
import { PHASE_NAMES } from "@/lib/types";
import { 
  RESOURCE_VISIBILITY_MESSAGES,
  getCoreTherapiesForPhase,
  PDF_TRIGGER_MESSAGES,
  getPDFTriggerMessage,
  type ResourceVisibilityLevel 
} from "@/lib/system-config";

const typeIcons = {
  PDF: FileText,
  VIDEO: Video,
  AUDIO: Headphones,
  CHECKLIST: CheckSquare,
};

interface Resource {
  id: string;
  title: string;
  description?: string;
  type: string;
  fileUrl: string;
  visibility?: ResourceVisibilityLevel;
  isTriggered?: boolean;
  triggerType?: string;
  triggerId?: string;
}

interface UserAction {
  id: string;
  label?: string;
  phase: string;
  isRequested: boolean;
}

interface TriggerContextInfo {
  isFirstPhaseEntry: boolean;
  phaseEntriesCount: number;
  hasVideoViewed: boolean;
}

// Componente para renderizar un recurso individual
function ResourceCard({ 
  resource, 
  index, 
  onVideoView,
  currentPhase 
}: { 
  resource: Resource; 
  index: number;
  onVideoView?: (resourceId: string, phase: string) => void;
  currentPhase?: string;
}) {
  const IconComponent = typeIcons[resource.type as keyof typeof typeIcons] || FileText;
  const isVideo = resource.type === 'VIDEO';
  const isTriggeredPDF = resource.isTriggered && resource.type === 'PDF';
  
  const handleClick = () => {
    if (isVideo && onVideoView && currentPhase) {
      // Registrar que el usuario vio el video
      onVideoView(resource.id, currentPhase);
    }
  };
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`card flex items-center gap-4 ${isVideo ? 'border-l-4 border-l-[#D4A574]' : ''} ${
        isTriggeredPDF ? 'bg-gradient-to-r from-[#F5EDE6] to-white' : ''
      }`}
    >
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${
        isVideo ? 'bg-[#D4A574]/30' : 'bg-[#D4A574]/20'
      }`}>
        <IconComponent className={`w-6 h-6 ${isVideo ? 'text-[#8B7355]' : 'text-[#C4785A]'}`} />
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-medium text-[#8B7355] truncate">
          {resource.title || 'Sin título'}
        </h3>
        {resource.description && (
          <p className="text-sm text-[#5D5348]/70 truncate">
            {resource.description}
          </p>
        )}
      </div>
      <a
        href={resource.fileUrl || '#'}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        className="btn-secondary flex items-center gap-2 text-sm py-2"
      >
        {resource.type === 'PDF' || resource.type === 'CHECKLIST' ? (
          <><Download className="w-4 h-4" /> Descargar</>
        ) : isVideo ? (
          <><Play className="w-4 h-4" /> Ver video</>
        ) : (
          <><ExternalLink className="w-4 h-4" /> Ver</>
        )}
      </a>
    </motion.div>
  );
}

export function ResourcesPage() {
  const [loading, setLoading] = useState(true);
  const [resources, setResources] = useState<Resource[]>([]);
  const [user, setUser] = useState<any>(null);
  const [showHidden, setShowHidden] = useState(false);
  const [userActions, setUserActions] = useState<UserAction[]>([]);
  const [triggerContext, setTriggerContext] = useState<TriggerContextInfo | null>(null);

  const fetchResources = useCallback(async () => {
    try {
      const res = await fetch("/api/resources");
      if (res.ok) {
        const data = await res.json();
        setResources(data.resources ?? []);
        setUserActions(data.userActions ?? []);
        setTriggerContext(data.triggerContext ?? null);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userRes = await fetch("/api/user");
        if (userRes.ok) {
          const userData = await userRes.json();
          setUser(userData);
        }

        await fetchResources();
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchData();
  }, [fetchResources]);

  const currentPhase = user?.currentPhase || 'RESET';
  const phaseName = PHASE_NAMES[currentPhase as keyof typeof PHASE_NAMES] || currentPhase;
  const isGrupal = user?.programType === 'GRUPAL';

  // Registrar interacción de video visto
  const handleVideoView = useCallback(async (resourceId: string, phase: string) => {
    try {
      await fetch("/api/user/interaction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          interactionType: 'VIDEO_VIEWED',
          resourceId,
          phase,
        }),
      });
      // Recargar recursos para actualizar visibilidad de PDFs
      setTimeout(() => fetchResources(), 1000);
    } catch (err) {
      console.error("Error registering video view:", err);
    }
  }, [fetchResources]);

  // Solicitar recurso de fase (acción del usuario "¿Qué es esta fase?")
  const handleRequestPhaseInfo = useCallback(async () => {
    try {
      await fetch("/api/user/interaction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          interactionType: 'RESOURCE_REQUESTED',
          phase: currentPhase,
        }),
      });
      // Recargar recursos para mostrar el PDF
      await fetchResources();
    } catch (err) {
      console.error("Error requesting phase info:", err);
    }
  }, [currentPhase, fetchResources]);

  // Clasificar recursos por visibilidad (ya calculada por el servidor)
  const { primaryResources, secondaryResources, hiddenResources } = useMemo(() => {
    const primary: Resource[] = [];
    const secondary: Resource[] = [];
    const hidden: Resource[] = [];

    resources.forEach(resource => {
      const visibility = resource.visibility || 'PRIMARY';
      
      switch (visibility) {
        case 'PRIMARY':
          primary.push(resource);
          break;
        case 'SECONDARY':
          secondary.push(resource);
          break;
        case 'HIDDEN':
          hidden.push(resource);
          break;
        default:
          primary.push(resource);
      }
    });

    return { 
      primaryResources: primary, 
      secondaryResources: secondary, 
      hiddenResources: hidden 
    };
  }, [resources]);

  // Obtener terapias núcleo para la fase actual
  const coreTherapies = useMemo(() => {
    return getCoreTherapiesForPhase(currentPhase);
  }, [currentPhase]);

  // Verificar si hay acción de usuario disponible (no solicitada aún)
  const availableUserAction = useMemo(() => {
    return userActions.find(a => a.phase === currentPhase && !a.isRequested);
  }, [userActions, currentPhase]);

  if (loading) {
    return <Loading message="Cargando recursos..." />;
  }

  const hasAnyResources = resources.length > 0 || coreTherapies.length > 0;
  const hasHiddenContent = hiddenResources.length > 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-serif text-[#8B7355] mb-2">Recursos</h1>
        <p className="text-[#5D5348]/70">
          Materiales disponibles para tu fase actual: <strong>{phaseName}</strong>
        </p>
      </div>

      {/* Mensaje de filosofía - siempre visible */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-sm text-[#5D5348]/60 italic border-l-2 border-[#D4A574]/30 pl-3"
      >
        {RESOURCE_VISIBILITY_MESSAGES.philosophy.noOverload}
      </motion.div>

      {/* Banner de valor para usuarios Grupales */}
      {isGrupal && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-[#F5EDE6] to-[#EDE4DA] rounded-xl p-4 border border-[#D4A574]/20"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-[#D4A574]/20 flex items-center justify-center flex-shrink-0">
              <BookOpen className="w-5 h-5 text-[#C4785A]" />
            </div>
            <div>
              <h3 className="font-medium text-[#8B7355] text-sm">Recursos de tu plan Grupal Acompañada</h3>
              <p className="text-xs text-[#5D5348]/70 mt-1">
                Aquí encontrarás guías y material de apoyo diseñado para cada fase de tu proceso. 
                Estos recursos son parte de tu acompañamiento, junto con las sesiones grupales 
                y la comunidad de apoyo.
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Botón de acción del usuario - "¿Qué es esta fase?" */}
      {availableUserAction && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center"
        >
          <button
            onClick={handleRequestPhaseInfo}
            className="flex items-center gap-2 px-4 py-2 text-sm text-[#8B7355]/80 hover:text-[#8B7355] hover:bg-[#F5EDE6] rounded-lg transition-colors border border-dashed border-[#D4A574]/30"
          >
            <HelpCircle className="w-4 h-4" />
            {availableUserAction.label || PDF_TRIGGER_MESSAGES.userAction.question}
          </button>
        </motion.div>
      )}

      {!hasAnyResources ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card text-center py-12"
        >
          <Folder className="w-16 h-16 text-[#D4A574]/50 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-[#8B7355] mb-2">
            Aún no hay recursos disponibles
          </h3>
          <p className="text-[#5D5348]/70 text-sm max-w-md mx-auto">
            Los recursos para tu fase se irán agregando pronto.
            {isGrupal && (
              <span className="block mt-2">
                Recuerda que tu plan incluye también sesiones grupales semanales y acceso a la comunidad de apoyo.
              </span>
            )}
          </p>
        </motion.div>
      ) : (
        <div className="space-y-8">
          {/* SECCIÓN PRIMARIA: Videos y contenido esencial */}
          {primaryResources.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-[#D4A574]" />
                <h2 className="text-lg font-medium text-[#8B7355]">Esenciales de la fase</h2>
              </div>
              <div className="grid gap-4">
                {primaryResources.map((resource, i) => (
                  <ResourceCard 
                    key={resource.id} 
                    resource={resource} 
                    index={i}
                    onVideoView={handleVideoView}
                    currentPhase={currentPhase}
                  />
                ))}
              </div>
            </section>
          )}

          {/* SECCIÓN TERAPIAS NÚCLEO */}
          {coreTherapies.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-[#C4785A]" />
                <h2 className="text-lg font-medium text-[#8B7355]">Terapias núcleo del sistema</h2>
              </div>
              <p className="text-sm text-[#5D5348]/70">
                Prácticas simples disponibles en cualquier momento. Sin obligación, solo opciones.
              </p>
              <div className="grid gap-3">
                {coreTherapies.map((therapy, i) => (
                  <motion.div
                    key={therapy.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="bg-gradient-to-r from-[#F5EDE6] to-[#EDE4DA] rounded-lg p-4 border border-[#D4A574]/20"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#D4A574]/20 flex items-center justify-center flex-shrink-0">
                        <Star className="w-5 h-5 text-[#C4785A]" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-[#8B7355]">{therapy.name}</h4>
                        <p className="text-xs text-[#5D5348]/70 mt-0.5">
                          {therapy.card?.whatIs?.substring(0, 100)}...
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
              <p className="text-xs text-[#5D5348]/50 italic">
                Encuentra más detalles en la sección &quot;Mi Día&quot;
              </p>
            </section>
          )}

          {/* SECCIÓN SECUNDARIA: Recursos de apoyo (incluye PDFs con trigger activo) */}
          {secondaryResources.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#8B7355]/70" />
                <h2 className="text-base font-medium text-[#8B7355]/80">
                  {PDF_TRIGGER_MESSAGES.behaviorTriggered.available}
                </h2>
              </div>
              <div className="grid gap-4">
                {secondaryResources.map((resource, i) => (
                  <div key={resource.id} className="space-y-2">
                    {/* Mensaje específico para cada PDF (literal, sin explicar por qué) */}
                    {resource.isTriggered && resource.triggerId && (
                      <p className="text-sm text-[#5D5348]/70 italic pl-3 border-l-2 border-[#D4A574]/30 whitespace-pre-line">
                        {getPDFTriggerMessage(resource.triggerId)}
                      </p>
                    )}
                    <ResourceCard 
                      resource={resource} 
                      index={i}
                      onVideoView={handleVideoView}
                      currentPhase={currentPhase}
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SECCIÓN OCULTA: Accesible bajo "ver más" */}
          {hasHiddenContent && (
            <section className="space-y-4">
              <button
                onClick={() => setShowHidden(!showHidden)}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg border border-dashed border-[#D4A574]/40 text-[#8B7355]/70 hover:bg-[#F5EDE6]/50 transition-colors"
              >
                {showHidden ? (
                  <>
                    <ChevronUp className="w-4 h-4" />
                    {RESOURCE_VISIBILITY_MESSAGES.hiddenSection.collapseButton}
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4" />
                    {RESOURCE_VISIBILITY_MESSAGES.hiddenSection.button}
                  </>
                )}
              </button>

              <AnimatePresence>
                {showHidden && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-4 overflow-hidden"
                  >
                    <p className="text-sm text-[#5D5348]/60 italic pl-2 border-l-2 border-[#D4A574]/20">
                      {RESOURCE_VISIBILITY_MESSAGES.hiddenSection.description}
                    </p>
                    <div className="grid gap-3">
                      {hiddenResources.map((resource, i) => (
                        <ResourceCard 
                          key={resource.id} 
                          resource={resource} 
                          index={i}
                          onVideoView={handleVideoView}
                          currentPhase={currentPhase}
                        />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
          )}

          {/* Mensaje de cierre */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-center text-sm text-[#5D5348]/50 py-4"
          >
            {RESOURCE_VISIBILITY_MESSAGES.philosophy.light}
          </motion.p>
        </div>
      )}
    </div>
  );
}
