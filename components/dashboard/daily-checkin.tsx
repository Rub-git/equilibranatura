"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sun, Moon, Heart, Sparkles, Check, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type BodyState = "LIGERO" | "CARGADO" | "DOLOR" | "INFLAMACION";

interface CheckInData {
  energyLevel: number;
  stressLevel: number;
  bodyState: BodyState;
  emotionalState: number;
}

interface CheckInResult {
  id: string;
  capacityLevel: string;
  regulatorMessage: string;
  suggestion: string;
  energyLevel: number;
  stressLevel: number;
  bodyState: string;
  emotionalState: number;
}

interface DailyCheckInProps {
  onComplete: () => void;
  existingCheckIn?: CheckInResult | null;
}

export function DailyCheckIn({ onComplete, existingCheckIn }: DailyCheckInProps) {
  const [step, setStep] = useState(existingCheckIn ? 5 : 0);
  const [data, setData] = useState<CheckInData>({
    energyLevel: 3,
    stressLevel: 3,
    bodyState: "LIGERO",
    emotionalState: 3
  });
  const [result, setResult] = useState<CheckInResult | null>(existingCheckIn || null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  // Si ya hizo check-in hoy, mostrar resultado
  useEffect(() => {
    if (existingCheckIn) {
      setResult(existingCheckIn);
      setStep(5);
    }
  }, [existingCheckIn]);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/user/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });

      const responseData = await response.json();
      if (response.ok) {
        setResult(responseData.checkIn);
        setStep(5);
      }
    } catch (error) {
      console.error("Error al enviar check-in:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderScale = (
    value: number,
    onChange: (val: number) => void,
    lowLabel: string,
    highLabel: string
  ) => (
    <div className="space-y-4">
      <div className="flex justify-between text-sm text-muted-foreground">
        <span>{lowLabel}</span>
        <span>{highLabel}</span>
      </div>
      <div className="flex gap-2 justify-center">
        {[1, 2, 3, 4, 5].map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => onChange(num)}
            className={`w-12 h-12 rounded-full text-lg font-medium transition-all duration-200 ${
              value === num
                ? "bg-primary text-primary-foreground scale-110 shadow-lg"
                : "bg-muted hover:bg-muted/80"
            }`}
          >
            {num}
          </button>
        ))}
      </div>
    </div>
  );

  const bodyStateOptions: { value: BodyState; label: string; icon: string }[] = [
    { value: "LIGERO", label: "Ligero", icon: "✨" },
    { value: "CARGADO", label: "Cargado", icon: "⚡" },
    { value: "DOLOR", label: "Con dolor", icon: "💢" },
    { value: "INFLAMACION", label: "Inflamado", icon: "🔥" }
  ];

  const getCapacityColor = (level: string) => {
    switch (level) {
      case "BAJA": return "bg-amber-100 text-amber-800 border-amber-200";
      case "MEDIA": return "bg-sky-100 text-sky-800 border-sky-200";
      case "BUENA": return "bg-emerald-100 text-emerald-800 border-emerald-200";
      default: return "bg-muted";
    }
  };

  const getCapacityLabel = (level: string) => {
    switch (level) {
      case "BAJA": return "Día de regulación";
      case "MEDIA": return "Día de equilibrio";
      case "BUENA": return "Día de fluidez";
      default: return level;
    }
  };

  // Vista minimizada (después de completar)
  if (isMinimized && result) {
    return (
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <button
          onClick={() => setIsMinimized(false)}
          className={`w-full p-4 rounded-xl border-2 ${getCapacityColor(result.capacityLevel)} flex items-center justify-between hover:shadow-md transition-shadow`}
        >
          <div className="flex items-center gap-3">
            <Sun className="w-5 h-5" />
            <span className="font-medium">{getCapacityLabel(result.capacityLevel)}</span>
          </div>
          <span className="text-sm opacity-75">Ver detalles</span>
        </button>
      </motion.div>
    );
  }

  // Vista de resultado completo
  if (step === 5 && result) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mb-6"
      >
        <Card className={`border-2 ${getCapacityColor(result.capacityLevel)} overflow-hidden`}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-full bg-white/50">
                  {result.capacityLevel === "BAJA" && <Moon className="w-5 h-5" />}
                  {result.capacityLevel === "MEDIA" && <Sun className="w-5 h-5" />}
                  {result.capacityLevel === "BUENA" && <Sparkles className="w-5 h-5" />}
                </div>
                <span className="font-semibold text-lg">
                  {getCapacityLabel(result.capacityLevel)}
                </span>
              </div>
              <button
                onClick={() => {
                  setIsMinimized(true);
                  onComplete();
                }}
                className="text-sm underline opacity-75 hover:opacity-100"
              >
                Minimizar
              </button>
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-white/60 rounded-lg">
                <p className="text-base leading-relaxed">{result.regulatorMessage}</p>
              </div>

              <div className="p-4 bg-white/40 rounded-lg border border-current/10">
                <p className="text-sm font-medium mb-1 opacity-75">Sugerencia del día:</p>
                <p className="text-base">{result.suggestion}</p>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-current/10 flex items-center gap-4 text-sm opacity-75">
              <span>⚡ Energía: {result.energyLevel}/5</span>
              <span>💨 Estrés: {result.stressLevel}/5</span>
              <span>💚 Emocional: {result.emotionalState}/5</span>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  // Formulario de check-in
  const steps = [
    {
      title: "Check-in de regulación",
      subtitle: "Tomará menos de 2 minutos. Sin juicios, solo observación."
    },
    {
      title: "¿Cómo sientes tu energía hoy?",
      subtitle: "No hay respuesta correcta. Solo observa."
    },
    {
      title: "¿Cómo está tu nivel de estrés?",
      subtitle: "Puede ser físico, mental o emocional."
    },
    {
      title: "¿Cómo sientes tu cuerpo?",
      subtitle: "Elige la opción más cercana a tu sensación."
    },
    {
      title: "¿Cómo está tu estado emocional?",
      subtitle: "Sin necesidad de analizarlo, solo sientiéndolo."
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6"
    >
      <Card className="border-2 border-primary/20 bg-gradient-to-br from-background to-muted/30 overflow-hidden">
        <CardContent className="p-6">
          {/* Progress bar */}
          <div className="mb-6">
            <div className="flex justify-between text-xs text-muted-foreground mb-2">
              <span>Check-in diario</span>
              <span>{step}/4</span>
            </div>
            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-primary"
                initial={{ width: 0 }}
                animate={{ width: `${(step / 4) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {/* Intro */}
              {step === 0 && (
                <div className="text-center py-6">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                    <Heart className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{steps[0].title}</h3>
                  <p className="text-muted-foreground mb-6">{steps[0].subtitle}</p>
                  <Button onClick={() => setStep(1)} className="gap-2">
                    Comenzar <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              )}

              {/* Energía */}
              {step === 1 && (
                <div className="py-4">
                  <h3 className="text-lg font-semibold mb-1 text-center">{steps[1].title}</h3>
                  <p className="text-sm text-muted-foreground mb-6 text-center">{steps[1].subtitle}</p>
                  {renderScale(
                    data.energyLevel,
                    (val) => setData({ ...data, energyLevel: val }),
                    "Muy baja",
                    "Muy alta"
                  )}
                  <div className="flex justify-end mt-6">
                    <Button onClick={() => setStep(2)} className="gap-2">
                      Siguiente <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}

              {/* Estrés */}
              {step === 2 && (
                <div className="py-4">
                  <h3 className="text-lg font-semibold mb-1 text-center">{steps[2].title}</h3>
                  <p className="text-sm text-muted-foreground mb-6 text-center">{steps[2].subtitle}</p>
                  {renderScale(
                    data.stressLevel,
                    (val) => setData({ ...data, stressLevel: val }),
                    "Muy bajo",
                    "Muy alto"
                  )}
                  <div className="flex justify-between mt-6">
                    <Button variant="ghost" onClick={() => setStep(1)}>Atrás</Button>
                    <Button onClick={() => setStep(3)} className="gap-2">
                      Siguiente <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}

              {/* Estado corporal */}
              {step === 3 && (
                <div className="py-4">
                  <h3 className="text-lg font-semibold mb-1 text-center">{steps[3].title}</h3>
                  <p className="text-sm text-muted-foreground mb-6 text-center">{steps[3].subtitle}</p>
                  <div className="grid grid-cols-2 gap-3">
                    {bodyStateOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setData({ ...data, bodyState: option.value })}
                        className={`p-4 rounded-xl border-2 transition-all duration-200 text-left ${
                          data.bodyState === option.value
                            ? "border-primary bg-primary/5 shadow-md"
                            : "border-muted hover:border-muted-foreground/30"
                        }`}
                      >
                        <span className="text-2xl mb-2 block">{option.icon}</span>
                        <span className="font-medium">{option.label}</span>
                      </button>
                    ))}
                  </div>
                  <div className="flex justify-between mt-6">
                    <Button variant="ghost" onClick={() => setStep(2)}>Atrás</Button>
                    <Button onClick={() => setStep(4)} className="gap-2">
                      Siguiente <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}

              {/* Estado emocional */}
              {step === 4 && (
                <div className="py-4">
                  <h3 className="text-lg font-semibold mb-1 text-center">{steps[4].title}</h3>
                  <p className="text-sm text-muted-foreground mb-6 text-center">{steps[4].subtitle}</p>
                  {renderScale(
                    data.emotionalState,
                    (val) => setData({ ...data, emotionalState: val }),
                    "Muy bajo",
                    "Muy bien"
                  )}
                  <div className="flex justify-between mt-6">
                    <Button variant="ghost" onClick={() => setStep(3)}>Atrás</Button>
                    <Button 
                      onClick={handleSubmit} 
                      disabled={isSubmitting}
                      className="gap-2"
                    >
                      {isSubmitting ? "Procesando..." : "Completar"}
                      <Check className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  );
}
