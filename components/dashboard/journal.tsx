"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, Feather, Calendar, Heart, Sparkles } from "lucide-react";
import { Loading } from "@/components/ui/loading";
import { format } from "date-fns";
import { es } from "date-fns/locale";

// Prompts guiados según el nivel de capacidad del check-in
const GUIDED_PROMPTS = {
  BAJA: [
    "¿Qué necesita hoy tu cuerpo?",
    "¿Qué sería suficiente para hoy?",
    "¿Hay algo pequeño que te haya dado calma?",
    "¿Qué puedes soltar hoy sin culpa?",
    "¿Cómo puedes cuidarte en este momento?"
  ],
  MEDIA: [
    "¿Qué fue suficiente hoy?",
    "¿Qué bajó un punto tu tensión?",
    "¿Hubo algún momento de calma?",
    "¿Qué te permitió fluir hoy?",
    "¿Qué notaste en tu cuerpo?"
  ],
  BUENA: [
    "¿Qué te nutrió hoy?",
    "¿Qué momento disfrutaste?",
    "¿Qué te dio energía?",
    "¿Cómo honraste tu bienestar hoy?",
    "¿Qué agradeces de este día?"
  ],
  DEFAULT: [
    "¿Cómo te sientes en este momento?",
    "¿Qué necesitas hoy?",
    "¿Hay algo que quieras soltar?",
    "¿Qué observas en tu cuerpo?",
    "¿Qué sería suficiente para hoy?"
  ]
};

export function JournalPage() {
  const [loading, setLoading] = useState(true);
  const [entries, setEntries] = useState<any[]>([]);
  const [todayCheckIn, setTodayCheckIn] = useState<any>(null);
  const [newEntry, setNewEntry] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [activePrompt, setActivePrompt] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetchEntries(), fetchTodayCheckIn()]).then(() => {
      setLoading(false);
    });
  }, []);

  const fetchEntries = async () => {
    try {
      const res = await fetch("/api/user/journal");
      if (res.ok) {
        const data = await res.json();
        setEntries(data ?? []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTodayCheckIn = async () => {
    try {
      const res = await fetch("/api/user/checkin");
      if (res.ok) {
        const data = await res.json();
        setTodayCheckIn(data.checkIn);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEntry?.trim()) return;
    
    setSubmitting(true);

    try {
      const res = await fetch("/api/user/journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newEntry }),
      });

      if (res.ok) {
        setNewEntry("");
        setActivePrompt(null);
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
        fetchEntries();
      }
    } catch (err) {
      console.error(err);
    }
    setSubmitting(false);
  };

  // Obtener prompts según el estado del día
  const getPrompts = () => {
    if (todayCheckIn?.capacityLevel) {
      return GUIDED_PROMPTS[todayCheckIn.capacityLevel as keyof typeof GUIDED_PROMPTS] || GUIDED_PROMPTS.DEFAULT;
    }
    return GUIDED_PROMPTS.DEFAULT;
  };

  const handlePromptClick = (prompt: string) => {
    setActivePrompt(prompt);
    // Si el textarea está vacío, añadir el prompt como inicio
    if (!newEntry?.trim()) {
      setNewEntry("");
    }
  };

  if (loading) {
    return <Loading message="Preparando tu espacio..." />;
  }

  const prompts = getPrompts();
  const capacityLabel = todayCheckIn?.capacityLevel === 'BAJA' ? 'día de regulación' :
                        todayCheckIn?.capacityLevel === 'MEDIA' ? 'día de equilibrio' :
                        todayCheckIn?.capacityLevel === 'BUENA' ? 'día de fluidez' : null;

  return (
    <div className="space-y-8">
      {/* Header suave */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl md:text-3xl font-serif text-[#8B7355] mb-2">
          Diario de Regulación
        </h1>
        <p className="text-[#5D5348]/70">
          Un espacio para escucharte. Sin obligación, sin evaluación.
        </p>
      </motion.div>

      {/* Área de escritura guiada */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card border-2 border-[#D4A574]/20"
      >
        {/* Contexto del día (si hay check-in) */}
        {capacityLabel && (
          <div className="flex items-center gap-2 text-sm text-[#8B7355]/80 mb-4 pb-4 border-b border-[#D4A574]/10">
            <Heart className="w-4 h-4" />
            <span>Hoy es un <strong>{capacityLabel}</strong>. Estas preguntas están pensadas para ti.</span>
          </div>
        )}

        {/* Prompts guiados */}
        <div className="mb-6">
          <p className="text-sm text-[#5D5348]/60 mb-3">
            Si lo deseas, elige una pregunta que te resuene:
          </p>
          <div className="flex flex-wrap gap-2">
            {prompts.map((prompt, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handlePromptClick(prompt)}
                className={`px-4 py-2 rounded-full text-sm transition-all duration-200 ${
                  activePrompt === prompt
                    ? 'bg-[#C4785A] text-white shadow-md'
                    : 'bg-[#F5EDE6] text-[#8B7355] hover:bg-[#D4A574]/30'
                }`}
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Área de escritura */}
        <form onSubmit={handleSubmit}>
          <AnimatePresence mode="wait">
            {activePrompt && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-3 p-3 bg-[#F5EDE6]/50 rounded-lg"
              >
                <p className="text-[#8B7355] font-medium flex items-center gap-2">
                  <Feather className="w-4 h-4" />
                  {activePrompt}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <textarea
            rows={5}
            value={newEntry}
            onChange={(e) => setNewEntry(e.target.value)}
            placeholder="Escribe lo que necesites... o simplemente respira."
            className="input-field resize-none mb-4 text-[#5D5348] placeholder:text-[#5D5348]/40"
          />

          <div className="flex items-center justify-between">
            <p className="text-xs text-[#5D5348]/50">
              Puedes escribir poco, mucho, o nada. Todo está bien.
            </p>
            <div className="flex items-center gap-3">
              <AnimatePresence>
                {saved && (
                  <motion.span
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-sm text-emerald-600 flex items-center gap-1"
                  >
                    <Sparkles className="w-4 h-4" />
                    Guardado
                  </motion.span>
                )}
              </AnimatePresence>
              <button
                type="submit"
                disabled={submitting || !newEntry?.trim()}
                className="btn-primary disabled:opacity-30 disabled:cursor-not-allowed"
              >
                {submitting ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </form>
      </motion.div>

      {/* Entradas anteriores - sin mensajes de culpa */}
      {entries?.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          <h2 className="text-lg font-serif text-[#8B7355] flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#D4A574]" />
            Tus reflexiones
          </h2>
          
          {entries.map((entry, i) => (
            <motion.div
              key={entry?.id || i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="card bg-white/70"
            >
              <div className="flex items-center gap-2 text-sm text-[#5D5348]/50 mb-3">
                <Calendar className="w-4 h-4" />
                {entry?.createdAt ? format(new Date(entry.createdAt), "EEEE d 'de' MMMM", { locale: es }) : ''}
              </div>
              <p className="text-[#5D5348] whitespace-pre-wrap leading-relaxed">{entry?.content || ''}</p>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
