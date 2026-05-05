"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { ArrowRight, ArrowLeft, Loader2, Leaf, Activity, Apple, Zap, Brain, Scale, Droplets, Sparkles, Check } from "lucide-react";

interface Question {
  id: string;
  text: string;
  module: string;
}

interface Module {
  id: string;
  name: string;
  icon: React.ReactNode;
  questions: Question[];
}

// Escala de respuesta universal
const RESPONSE_OPTIONS = [
  { value: 1, label: "Me pasa seguido" },
  { value: 2, label: "A veces" },
  { value: 3, label: "Casi nunca" },
];

// Objetivos disponibles (3 módulos iniciales)
const OBJECTIVES = [
  { id: 'WEIGHT', label: 'Control de peso', icon: Scale, description: 'Un proceso natural para ayudar al cuerpo a recuperar su equilibrio metabólico y favorecer una regulación saludable del peso.' },
  { id: 'METABOLIC', label: 'Regulación metabólica', icon: Droplets, description: 'Un acompañamiento natural orientado a mejorar la regulación metabólica y apoyar el equilibrio del azúcar en sangre.' },
  { id: 'WELLBEING', label: 'Bienestar general', icon: Sparkles, description: 'Un proceso integral para recuperar energía, equilibrio y bienestar general.' },
];

// 20 preguntas organizadas en 4 módulos
const MODULES: Module[] = [
  {
    id: "carga",
    name: "Carga del organismo",
    icon: <Activity className="w-5 h-5" />,
    questions: [
      { id: "q1", text: "¿Con qué frecuencia sientes inflamación abdominal o pesadez después de comer?", module: "carga" },
      { id: "q2", text: "¿Sueles sentir cansancio o pesadez durante el día sin causa clara?", module: "carga" },
      { id: "q3", text: "¿Con qué frecuencia consumes alimentos ultraprocesados o comida rápida?", module: "carga" },
      { id: "q4", text: "¿Sueles sentir dolores corporales o inflamación en articulaciones?", module: "carga" },
      { id: "q5", text: "¿Tu digestión suele sentirse lenta o pesada?", module: "carga" },
    ],
  },
  {
    id: "nutricion",
    name: "Nutrición celular",
    icon: <Apple className="w-5 h-5" />,
    questions: [
      { id: "q6", text: "¿Con qué frecuencia consumes alimentos frescos (frutas, verduras, comida natural)?", module: "nutricion" },
      { id: "q7", text: "¿Sueles sentir antojos fuertes de azúcar o ultraprocesados?", module: "nutricion" },
      { id: "q8", text: "¿Sientes que tu energía baja rápido entre comidas?", module: "nutricion" },
      { id: "q9", text: "¿Tu alimentación incluye fuentes variadas de proteínas, minerales y nutrientes?", module: "nutricion" },
      { id: "q10", text: "¿Con qué frecuencia usas suplementos o alimentos ricos en nutrientes?", module: "nutricion" },
    ],
  },
  {
    id: "activacion",
    name: "Activación metabólica",
    icon: <Zap className="w-5 h-5" />,
    questions: [
      { id: "q11", text: "¿Con qué frecuencia realizas actividad física o movimiento corporal?", module: "activacion" },
      { id: "q12", text: "¿Cómo describirías tu energía al despertar?", module: "activacion" },
      { id: "q13", text: "¿Sientes que tu metabolismo es lento o que te cuesta perder peso?", module: "activacion" },
      { id: "q14", text: "¿Con qué frecuencia pasas tiempo al aire libre o caminando?", module: "activacion" },
      { id: "q15", text: "¿Cómo describirías tu vitalidad física durante el día?", module: "activacion" },
    ],
  },
  {
    id: "regulacion",
    name: "Capacidad de regulación",
    icon: <Brain className="w-5 h-5" />,
    questions: [
      { id: "q16", text: "¿Cómo describirías la calidad de tu sueño?", module: "regulacion" },
      { id: "q17", text: "¿Con qué frecuencia sientes estrés o tensión emocional?", module: "regulacion" },
      { id: "q18", text: "¿Te resulta fácil relajarte o desconectar al final del día?", module: "regulacion" },
      { id: "q19", text: "¿Sientes que tu cuerpo se recupera bien después del esfuerzo?", module: "regulacion" },
      { id: "q20", text: "¿Cómo describirías tu sensación general de bienestar?", module: "regulacion" },
    ],
  },
];

// Flatten all questions
const ALL_QUESTIONS = MODULES.flatMap(m => m.questions);

interface EvaluationResult {
  iro: number;
  moduleScores: Record<string, number>;
  recommendedPhase: string;
  phaseTitle: string;
  phaseMessage: string;
}

// GA event helper
function trackEvent(eventName: string, params?: Record<string, string>) {
  if (typeof window !== 'undefined' && (window as any).gtag) {
    (window as any).gtag('event', eventName, {
      event_category: 'evaluation',
      ...params,
    });
  }
}

export function EvaluationContent() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [showIntro, setShowIntro] = useState(true);
  const [evaluationId, setEvaluationId] = useState<string | null>(null);
  const [showObjectiveSelection, setShowObjectiveSelection] = useState(false);
  const [selectedObjective, setSelectedObjective] = useState<string | null>(null);
  const [isSavingObjective, setIsSavingObjective] = useState(false);

  const totalQuestions = ALL_QUESTIONS.length;
  const progress = ((currentQuestion + 1) / totalQuestions) * 100;

  // Track evaluation start
  useEffect(() => {
    if (!showIntro) {
      trackEvent('evaluation_started');
    }
  }, [showIntro]);

  const handleAnswer = (value: number) => {
    const question = ALL_QUESTIONS[currentQuestion];
    setAnswers({ ...answers, [question.id]: value });

    if (currentQuestion < totalQuestions - 1) {
      setTimeout(() => setCurrentQuestion(currentQuestion + 1), 300);
    }
  };

  const handleBack = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const formattedAnswers = Object.entries(answers).map(([questionId, value]) => ({
        questionId,
        value,
      }));

      const res = await fetch("/api/evaluation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: formattedAnswers }),
      });

      const data = await res.json();
      if (data.success) {
        setResult(data.result);
        setEvaluationId(data.evaluationId);
        trackEvent('evaluation_completed', { iro: String(data.result.iro), phase: data.result.recommendedPhase });
      }
    } catch (error) {
      console.error("Error submitting evaluation:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSelectObjective = async (objectiveId: string) => {
    setSelectedObjective(objectiveId);
    setIsSavingObjective(true);
    
    try {
      if (evaluationId) {
        await fetch("/api/evaluation", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ evaluationId, objective: objectiveId }),
        });
      }
      trackEvent('evaluation_objective_selected', { objective: objectiveId });
    } catch (error) {
      console.error("Error saving objective:", error);
    } finally {
      setIsSavingObjective(false);
    }
  };

  const allAnswered = Object.keys(answers).length === totalQuestions;

  // Get current module info
  const getCurrentModule = () => {
    const question = ALL_QUESTIONS[currentQuestion];
    return MODULES.find(m => m.id === question.module);
  };

  // Pantalla de introducción
  if (showIntro) {
    return (
      <>
        <section className="py-16 bg-gradient-to-br from-[#FDF8F4] to-[#F5EDE6]">
          <div className="section-container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-2xl mx-auto text-center"
            >
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#8B9A7D]/10 text-[#6B7A5D] text-sm mb-6">
                <Leaf className="w-4 h-4" />
                Evaluación gratuita · 3-5 minutos
              </span>
              <h1 className="text-3xl md:text-4xl font-serif text-[#8B7355] mb-6">
                Evalúa tu Índice de Regulación del Organismo
              </h1>
              <p className="text-[#5D5348]/80 text-lg mb-4">
                Descubre cómo está tu cuerpo en cuatro áreas clave y recibe una recomendación personalizada para comenzar tu proceso.
              </p>
              <p className="text-[#5D5348]/60 mb-8">
                20 preguntas rápidas. No hay respuestas correctas o incorrectas.
              </p>

              {/* Module preview */}
              <div className="grid grid-cols-2 gap-3 mb-10 max-w-md mx-auto text-left">
                {MODULES.map((module) => (
                  <div key={module.id} className="flex items-center gap-2 text-sm text-[#5D5348]/70">
                    <span className="text-[#8B9A7D]">{module.icon}</span>
                    {module.name}
                  </div>
                ))}
              </div>

              <button
                onClick={() => setShowIntro(false)}
                className="btn-primary inline-flex items-center gap-2"
              >
                Comenzar evaluación
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          </div>
        </section>
      </>
    );
  }

  // Pantalla de resultado
  if (result) {
    const moduleLabels: Record<string, { name: string; icon: React.ReactNode }> = {
      carga: { name: "Carga del organismo", icon: <Activity className="w-4 h-4" /> },
      nutricion: { name: "Nutrición celular", icon: <Apple className="w-4 h-4" /> },
      activacion: { name: "Activación metabólica", icon: <Zap className="w-4 h-4" /> },
      regulacion: { name: "Capacidad de regulación", icon: <Brain className="w-4 h-4" /> },
    };

    const phaseColors: Record<string, string> = {
      RESET: "bg-amber-500",
      NUTRIR: "bg-emerald-500",
      ACTIVAR: "bg-sky-500",
      SOSTENER: "bg-violet-500",
    };

    // Si ya seleccionó objetivo, mostrar pantalla final
    if (selectedObjective) {
      const selectedObj = OBJECTIVES.find(o => o.id === selectedObjective);
      const Icon = selectedObj?.icon || Sparkles;
      
      return (
        <>
          <section className="py-12 bg-gradient-to-br from-[#FDF8F4] to-[#F5EDE6] min-h-[80vh]">
            <div className="section-container">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-2xl mx-auto text-center"
              >
                <div className="w-16 h-16 rounded-full bg-[#8B9A7D]/20 flex items-center justify-center mx-auto mb-6">
                  <Check className="w-8 h-8 text-[#8B9A7D]" />
                </div>
                <h2 className="text-2xl md:text-3xl font-serif text-[#8B7355] mb-4">
                  Tu perfil está listo
                </h2>
                <div className="card bg-white/90 p-6 mb-6 text-left">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="text-4xl font-serif text-[#8B7355]">{result.iro}%</div>
                    <div>
                      <p className="text-sm text-[#5D5348]/60">IRO</p>
                      <p className="text-sm font-medium text-[#8B7355]">{result.recommendedPhase}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 p-3 bg-[#F5EDE6] rounded-lg">
                    <Icon className="w-5 h-5 text-[#C4785A]" />
                    <span className="text-[#5D5348]">{selectedObj?.label}</span>
                  </div>
                </div>
                <p className="text-[#5D5348]/70 mb-8">
                  Ahora puedes elegir el plan de acompañamiento que mejor se adapte a ti.
                </p>
                {/* CTAs */}
                <div className="flex flex-col sm:flex-row gap-3 mb-8">
                  <Link
                    href="/#planes"
                    onClick={() => trackEvent('evaluation_view_plans_clicked')}
                    className="btn-primary flex-1 flex items-center justify-center gap-2"
                  >
                    Ver planes
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/seleccionar-programa"
                    onClick={() => trackEvent('evaluation_start_program_clicked')}
                    className="btn-secondary flex-1 flex items-center justify-center gap-2"
                  >
                    Comenzar mi proceso
                  </Link>
                </div>
                {/* Disclaimer */}
                <p className="text-xs text-[#5D5348]/50">
                  Esta evaluación no es un diagnóstico médico. Es una guía de acompañamiento para bienestar general.
                </p>
              </motion.div>
            </div>
          </section>
        </>
      );
    }

    // Si mostrar selección de objetivo
    if (showObjectiveSelection) {
      return (
        <>
          <section className="py-12 bg-gradient-to-br from-[#FDF8F4] to-[#F5EDE6] min-h-[80vh]">
            <div className="section-container">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-2xl mx-auto"
              >
                <div className="text-center mb-8">
                  <h2 className="text-2xl md:text-3xl font-serif text-[#8B7355] mb-3">
                    ¿Cuál es tu principal objetivo ahora?
                  </h2>
                  <p className="text-[#5D5348]/70">
                    Esto nos ayuda a personalizar tu experiencia. Puedes cambiarlo después.
                  </p>
                </div>
                
                <div className="space-y-3 mb-8">
                  {OBJECTIVES.map((obj) => {
                    const Icon = obj.icon;
                    return (
                      <button
                        key={obj.id}
                        onClick={() => handleSelectObjective(obj.id)}
                        disabled={isSavingObjective}
                        className="w-full text-left p-4 rounded-lg border-2 border-[#E8DDD4] hover:border-[#C4785A] hover:bg-[#FDF8F4] transition-all duration-200 flex items-center gap-4"
                      >
                        <div className="w-10 h-10 rounded-full bg-[#C4785A]/10 flex items-center justify-center flex-shrink-0">
                          <Icon className="w-5 h-5 text-[#C4785A]" />
                        </div>
                        <div>
                          <p className="font-medium text-[#5D5348]">{obj.label}</p>
                          <p className="text-sm text-[#5D5348]/60">{obj.description}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => setShowObjectiveSelection(false)}
                  className="flex items-center gap-2 text-sm text-[#5D5348]/60 hover:text-[#5D5348] mx-auto"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Volver a mi resultado
                </button>
              </motion.div>
            </div>
          </section>
        </>
      );
    }

    // Pantalla de resultado IRO
    return (
      <>
        <section className="py-12 bg-gradient-to-br from-[#FDF8F4] to-[#F5EDE6] min-h-[80vh]">
          <div className="section-container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-2xl mx-auto"
            >
              {/* IRO Score */}
              <div className="text-center mb-10">
                <p className="text-sm text-[#5D5348]/60 mb-2">Tu Índice de Regulación del Organismo (IRO)</p>
                <div className="inline-flex items-baseline gap-1">
                  <span className="text-6xl md:text-7xl font-serif text-[#8B7355]">{result.iro}</span>
                  <span className="text-2xl text-[#8B7355]/60">%</span>
                </div>
              </div>

              {/* Sub-índices */}
              <div className="card bg-white/90 p-6 mb-6">
                <h3 className="text-sm font-medium text-[#5D5348]/60 mb-4">Detalle por área</h3>
                <div className="space-y-4">
                  {Object.entries(result.moduleScores).map(([key, score]) => (
                    <div key={key}>
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2 text-sm text-[#5D5348]">
                          <span className="text-[#8B9A7D]">{moduleLabels[key]?.icon}</span>
                          {moduleLabels[key]?.name}
                        </div>
                        <span className="text-sm font-medium text-[#8B7355]">{score}%</span>
                      </div>
                      <div className="h-2 bg-[#E8DDD4] rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-[#8B9A7D]"
                          initial={{ width: 0 }}
                          animate={{ width: `${score}%` }}
                          transition={{ duration: 0.8, delay: 0.2 }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Fase recomendada */}
              <div className="card bg-white/90 p-6 mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-3 h-3 rounded-full ${phaseColors[result.recommendedPhase]}`} />
                  <h3 className="text-lg font-serif text-[#8B7355]">{result.phaseTitle}</h3>
                </div>
                <p className="text-[#5D5348]/80 leading-relaxed">
                  {result.phaseMessage}
                </p>
              </div>

              {/* CTA para selección de objetivo */}
              <button
                onClick={() => setShowObjectiveSelection(true)}
                className="btn-primary w-full flex items-center justify-center gap-2 mb-4"
              >
                Continuar
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Disclaimer */}
              <p className="text-xs text-[#5D5348]/50 text-center">
                Esta evaluación no es un diagnóstico médico. Es una guía de acompañamiento para bienestar general.
              </p>
            </motion.div>
          </div>
        </section>
      </>
    );
  }

  // Flujo de preguntas
  const question = ALL_QUESTIONS[currentQuestion];
  const currentModule = getCurrentModule();
  const isLastQuestion = currentQuestion === totalQuestions - 1;

  // Calculate module progress
  const moduleIndex = MODULES.findIndex(m => m.id === question.module);
  const questionInModule = MODULES[moduleIndex].questions.findIndex(q => q.id === question.id) + 1;
  const totalInModule = MODULES[moduleIndex].questions.length;

  return (
    <>
      <section className="py-8 bg-gradient-to-br from-[#FDF8F4] to-[#F5EDE6] min-h-[85vh]">
        <div className="section-container">
          <div className="max-w-2xl mx-auto">
            {/* Module indicator */}
            <div className="flex items-center gap-2 mb-4">
              <span className="text-[#8B9A7D]">{currentModule?.icon}</span>
              <span className="text-sm font-medium text-[#5D5348]">{currentModule?.name}</span>
              <span className="text-sm text-[#5D5348]/50">({questionInModule}/{totalInModule})</span>
            </div>

            {/* Progress bar */}
            <div className="mb-6">
              <div className="flex justify-between text-xs text-[#5D5348]/50 mb-1.5">
                <span>Pregunta {currentQuestion + 1} de {totalQuestions}</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="h-1 bg-[#E8DDD4] rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-[#8B9A7D]"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>

            {/* Question */}
            <AnimatePresence mode="wait">
              <motion.div
                key={question.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="card bg-white/90 p-6 md:p-8"
              >
                <h2 className="text-lg md:text-xl font-serif text-[#8B7355] mb-6">
                  {question.text}
                </h2>

                <div className="space-y-2.5">
                  {RESPONSE_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => handleAnswer(option.value)}
                      className={`w-full text-left p-4 rounded-lg border-2 transition-all duration-200 ${
                        answers[question.id] === option.value
                          ? "border-[#8B9A7D] bg-[#8B9A7D]/10"
                          : "border-[#E8DDD4] hover:border-[#D4A574] hover:bg-[#FDF8F4]"
                      }`}
                    >
                      <span className="text-[#5D5348]">{option.label}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Navigation */}
            <div className="flex justify-between items-center mt-5">
              <button
                onClick={handleBack}
                disabled={currentQuestion === 0}
                className="flex items-center gap-2 text-sm text-[#5D5348]/60 hover:text-[#5D5348] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Anterior
              </button>

              {isLastQuestion && allAnswered && (
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="btn-primary flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Calculando...
                    </>
                  ) : (
                    <>
                      Ver mi resultado
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
