import { PHASE_NAMES } from "@/lib/types";
import { ProgramPhase } from "@prisma/client";

const phaseColors: Record<ProgramPhase, string> = {
  RESET: "bg-emerald-100 text-emerald-700",
  NUTRIR: "bg-amber-100 text-amber-700",
  ACTIVAR: "bg-sky-100 text-sky-700",
  SOSTENER: "bg-purple-100 text-purple-700",
};

export function PhaseBadge({ phase }: { phase: ProgramPhase | null | undefined }) {
  if (!phase) return null;
  
  return (
    <span className={`px-3 py-1 rounded-full text-sm font-medium ${phaseColors[phase] || ''}`}>
      {PHASE_NAMES[phase] || phase}
    </span>
  );
}
