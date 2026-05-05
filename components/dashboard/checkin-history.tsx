"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { TrendingUp, TrendingDown, Minus, Activity, Sun, Moon, Sparkles, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loading } from "@/components/ui/loading";

interface CheckIn {
  id: string;
  checkInDate: string;
  energyLevel: number;
  stressLevel: number;
  bodyState: string;
  emotionalState: number;
  capacityLevel: string;
  regulatorMessage: string;
  suggestion: string;
}

interface Patterns {
  totalCheckIns: number;
  avgEnergy: number;
  avgStress: number;
  avgEmotional: number;
  capacityDistribution: {
    BAJA: number;
    MEDIA: number;
    BUENA: number;
  };
  bodyStateDistribution: {
    LIGERO: number;
    CARGADO: number;
    DOLOR: number;
    INFLAMACION: number;
  };
  trend: 'MEJORANDO' | 'ESTABLE' | 'REQUIERE_ATENCION';
  consistency: number;
}

export function CheckInHistory() {
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [patterns, setPatterns] = useState<Patterns | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch("/api/user/checkin/history?patterns=true&limit=30");
        if (res.ok) {
          const data = await res.json();
          setCheckIns(data.checkIns);
          setPatterns(data.patterns);
        }
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchHistory();
  }, []);

  if (loading) {
    return <Loading message="Cargando tu historial..." />;
  }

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

  const getCapacityIcon = (level: string) => {
    switch (level) {
      case "BAJA": return <Moon className="w-4 h-4" />;
      case "MEDIA": return <Sun className="w-4 h-4" />;
      case "BUENA": return <Sparkles className="w-4 h-4" />;
      default: return null;
    }
  };

  const getBodyStateLabel = (state: string) => {
    switch (state) {
      case "LIGERO": return "✨ Ligero";
      case "CARGADO": return "⚡ Cargado";
      case "DOLOR": return "💢 Con dolor";
      case "INFLAMACION": return "🔥 Inflamado";
      default: return state;
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "MEJORANDO": return <TrendingUp className="w-5 h-5 text-emerald-600" />;
      case "REQUIERE_ATENCION": return <TrendingDown className="w-5 h-5 text-amber-600" />;
      default: return <Minus className="w-5 h-5 text-sky-600" />;
    }
  };

  const getTrendLabel = (trend: string) => {
    switch (trend) {
      case "MEJORANDO": return "Tendencia positiva";
      case "REQUIERE_ATENCION": return "Requiere atención";
      default: return "Estable";
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl md:text-3xl font-serif text-[#8B7355] mb-2">
          Mi Regulación
        </h1>
        <p className="text-[#5D5348]/70">
          Observa tu proceso sin juzgarlo. Cada día es parte del camino.
        </p>
      </motion.div>

      {/* Patrones - Solo si hay suficientes check-ins */}
      {patterns && patterns.totalCheckIns >= 3 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Activity className="w-5 h-5 text-[#C4785A]" />
                Tus patrones
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {/* Tendencia */}
                <div className="p-4 bg-muted/30 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    {getTrendIcon(patterns.trend)}
                    <span className="text-sm font-medium">{getTrendLabel(patterns.trend)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Basado en tus últimos {patterns.totalCheckIns} check-ins
                  </p>
                </div>

                {/* Consistencia */}
                <div className="p-4 bg-muted/30 rounded-lg">
                  <div className="text-2xl font-bold text-[#C4785A] mb-1">
                    {patterns.consistency}%
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Consistencia semanal
                  </p>
                </div>

                {/* Energía promedio */}
                <div className="p-4 bg-muted/30 rounded-lg">
                  <div className="text-2xl font-bold text-[#8B7355] mb-1">
                    {patterns.avgEnergy}/5
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Energía promedio
                  </p>
                </div>

                {/* Estado emocional promedio */}
                <div className="p-4 bg-muted/30 rounded-lg">
                  <div className="text-2xl font-bold text-[#8B7355] mb-1">
                    {patterns.avgEmotional}/5
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Bienestar emocional
                  </p>
                </div>
              </div>

              {/* Distribución de capacidad */}
              <div className="space-y-3">
                <p className="text-sm font-medium text-[#5D5348]">Distribución de tus días:</p>
                <div className="flex gap-2 h-8 rounded-lg overflow-hidden">
                  {patterns.capacityDistribution.BAJA > 0 && (
                    <div 
                      className="bg-amber-200 flex items-center justify-center text-xs font-medium text-amber-800"
                      style={{ flex: patterns.capacityDistribution.BAJA }}
                    >
                      {patterns.capacityDistribution.BAJA > 2 && `${patterns.capacityDistribution.BAJA} regulación`}
                    </div>
                  )}
                  {patterns.capacityDistribution.MEDIA > 0 && (
                    <div 
                      className="bg-sky-200 flex items-center justify-center text-xs font-medium text-sky-800"
                      style={{ flex: patterns.capacityDistribution.MEDIA }}
                    >
                      {patterns.capacityDistribution.MEDIA > 2 && `${patterns.capacityDistribution.MEDIA} equilibrio`}
                    </div>
                  )}
                  {patterns.capacityDistribution.BUENA > 0 && (
                    <div 
                      className="bg-emerald-200 flex items-center justify-center text-xs font-medium text-emerald-800"
                      style={{ flex: patterns.capacityDistribution.BUENA }}
                    >
                      {patterns.capacityDistribution.BUENA > 2 && `${patterns.capacityDistribution.BUENA} fluidez`}
                    </div>
                  )}
                </div>
                <div className="flex gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <div className="w-3 h-3 rounded bg-amber-200" /> Regulación
                  </span>
                  <span className="flex items-center gap-1">
                    <div className="w-3 h-3 rounded bg-sky-200" /> Equilibrio
                  </span>
                  <span className="flex items-center gap-1">
                    <div className="w-3 h-3 rounded bg-emerald-200" /> Fluidez
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Historial */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calendar className="w-5 h-5 text-[#C4785A]" />
              Historial de check-ins
            </CardTitle>
          </CardHeader>
          <CardContent>
            {checkIns.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>Aún no tienes check-ins registrados.</p>
                <p className="text-sm mt-2">Completa tu primer check-in desde el dashboard.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {checkIns.map((checkIn) => (
                  <motion.div
                    key={checkIn.id}
                    layout
                    className={`border rounded-xl overflow-hidden transition-all ${
                      expandedId === checkIn.id ? 'shadow-md' : ''
                    }`}
                  >
                    <button
                      onClick={() => setExpandedId(expandedId === checkIn.id ? null : checkIn.id)}
                      className={`w-full p-4 flex items-center justify-between ${getCapacityColor(checkIn.capacityLevel)}`}
                    >
                      <div className="flex items-center gap-3">
                        {getCapacityIcon(checkIn.capacityLevel)}
                        <div className="text-left">
                          <div className="font-medium">
                            {format(new Date(checkIn.checkInDate), "EEEE d 'de' MMMM", { locale: es })}
                          </div>
                          <div className="text-sm opacity-75">
                            {getCapacityLabel(checkIn.capacityLevel)}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <span>⚡ {checkIn.energyLevel}</span>
                        <span>💚 {checkIn.emotionalState}</span>
                      </div>
                    </button>

                    {expandedId === checkIn.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="p-4 bg-background border-t space-y-4"
                      >
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Energía</span>
                            <div className="font-medium">{checkIn.energyLevel}/5</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Estrés</span>
                            <div className="font-medium">{checkIn.stressLevel}/5</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Cuerpo</span>
                            <div className="font-medium">{getBodyStateLabel(checkIn.bodyState)}</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Emocional</span>
                            <div className="font-medium">{checkIn.emotionalState}/5</div>
                          </div>
                        </div>

                        <div className="p-3 bg-muted/30 rounded-lg">
                          <p className="text-sm font-medium mb-1">Mensaje del día:</p>
                          <p className="text-sm text-muted-foreground">{checkIn.regulatorMessage}</p>
                        </div>

                        <div className="p-3 bg-muted/20 rounded-lg">
                          <p className="text-sm font-medium mb-1">Sugerencia:</p>
                          <p className="text-sm text-muted-foreground">{checkIn.suggestion}</p>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
