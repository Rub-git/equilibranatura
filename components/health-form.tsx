"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ClipboardList, AlertCircle, ArrowRight, CheckCircle } from "lucide-react";
import { Loading } from "@/components/ui/loading";

export function HealthFormComponent() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    age: "",
    healthHistory: "",
    currentSymptoms: "",
    energyLevel: "5",
    stressLevel: "5",
    digestiveStatus: "REGULAR",
    expectations: "",
    previousTreatments: "",
    disclaimer: false,
  });

  useEffect(() => {
    const checkUser = async () => {
      try {
        const res = await fetch("/api/user");
        if (res.ok) {
          const user = await res.json();
          if (!user?.programType) {
            router.replace("/seleccionar-programa");
            return;
          }
          if (user?.hasCompletedForm && user?.hasPaid) {
            router.replace("/dashboard");
            return;
          }
          if (user?.healthForm) {
            // Pre-fill if exists
            setFormData({
              age: user.healthForm.age?.toString() || "",
              healthHistory: user.healthForm.healthHistory || "",
              currentSymptoms: user.healthForm.currentSymptoms || "",
              energyLevel: user.healthForm.energyLevel?.toString() || "5",
              stressLevel: user.healthForm.stressLevel?.toString() || "5",
              digestiveStatus: user.healthForm.digestiveStatus || "REGULAR",
              expectations: user.healthForm.expectations || "",
              previousTreatments: user.healthForm.previousTreatments || "",
              disclaimer: user.healthForm.disclaimer || false,
            });
          }
        }
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    checkUser();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!formData.disclaimer) {
      setError("Debes confirmar que comprendes que este programa NO es un tratamiento médico");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/user/health-form", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data?.error || "Error al guardar");
      }

      router.push("/pago");
    } catch (err: any) {
      setError(err?.message || "Error al guardar el formulario");
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Loading message="Cargando formulario..." />;
  }

  return (
    <div className="section-container">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#8B9A7D]/10 text-[#6B7A5D] text-sm mb-4">
            <ClipboardList className="w-4 h-4" />
            Paso 2 de 3
          </span>
          <h1 className="text-3xl md:text-4xl font-serif text-[#8B7355] mb-4">
            Formulario de Salud Inicial
          </h1>
          <p className="text-[#5D5348]/80">
            Esta información nos ayudará a conocerte mejor y personalizar tu acompañamiento.
          </p>
        </div>

        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="card space-y-6"
        >
          <div>
            <label className="block text-sm font-medium text-[#8B7355] mb-2">Edad *</label>
            <input
              type="number"
              required
              min="18"
              max="100"
              value={formData.age}
              onChange={(e) => setFormData({ ...formData, age: e.target.value })}
              className="input-field"
              placeholder="Tu edad"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#8B7355] mb-2">Antecedentes de salud *</label>
            <textarea
              required
              rows={3}
              value={formData.healthHistory}
              onChange={(e) => setFormData({ ...formData, healthHistory: e.target.value })}
              className="input-field resize-none"
              placeholder="Describe cualquier condición de salud relevante (diabetes, hipertensión, etc.)"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#8B7355] mb-2">Síntomas actuales *</label>
            <textarea
              required
              rows={3}
              value={formData.currentSymptoms}
              onChange={(e) => setFormData({ ...formData, currentSymptoms: e.target.value })}
              className="input-field resize-none"
              placeholder="¿Qué síntomas experimentas actualmente?"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-[#8B7355] mb-2">
                Nivel de energía (1-10): {formData.energyLevel}
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={formData.energyLevel}
                onChange={(e) => setFormData({ ...formData, energyLevel: e.target.value })}
                className="w-full h-2 bg-[#F5EDE6] rounded-lg appearance-none cursor-pointer accent-[#C4785A]"
              />
              <div className="flex justify-between text-xs text-[#5D5348]/60 mt-1">
                <span>Muy baja</span>
                <span>Muy alta</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#8B7355] mb-2">
                Nivel de estrés (1-10): {formData.stressLevel}
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={formData.stressLevel}
                onChange={(e) => setFormData({ ...formData, stressLevel: e.target.value })}
                className="w-full h-2 bg-[#F5EDE6] rounded-lg appearance-none cursor-pointer accent-[#C4785A]"
              />
              <div className="flex justify-between text-xs text-[#5D5348]/60 mt-1">
                <span>Muy bajo</span>
                <span>Muy alto</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#8B7355] mb-2">Estado digestivo *</label>
            <select
              required
              value={formData.digestiveStatus}
              onChange={(e) => setFormData({ ...formData, digestiveStatus: e.target.value })}
              className="input-field"
            >
              <option value="BUENO">Bueno - Sin problemas</option>
              <option value="REGULAR">Regular - Molestias ocasionales</option>
              <option value="PROBLEMATICO">Problemático - Molestias frecuentes</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#8B7355] mb-2">Expectativas sobre el programa *</label>
            <textarea
              required
              rows={3}
              value={formData.expectations}
              onChange={(e) => setFormData({ ...formData, expectations: e.target.value })}
              className="input-field resize-none"
              placeholder="¿Qué esperas lograr con este programa?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#8B7355] mb-2">Historial de tratamientos previos *</label>
            <textarea
              required
              rows={3}
              value={formData.previousTreatments}
              onChange={(e) => setFormData({ ...formData, previousTreatments: e.target.value })}
              className="input-field resize-none"
              placeholder="¿Has intentado otros programas o tratamientos? Cuéntanos tu experiencia."
            />
          </div>

          <div className="bg-[#FDF8F4] p-4 rounded-lg border border-[#D4A574]/30">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.disclaimer}
                onChange={(e) => setFormData({ ...formData, disclaimer: e.target.checked })}
                className="mt-1 w-5 h-5 rounded border-[#D4A574] text-[#C4785A] focus:ring-[#C4785A]"
              />
              <span className="text-sm text-[#5D5348]">
                <strong>Comprendo que este programa NO es un tratamiento médico</strong> y que debo consultar con un profesional de la salud antes de realizar cambios significativos en mi alimentación o estilo de vida, especialmente si tengo condiciones de salud preexistentes.
              </span>
            </label>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-600 text-sm">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !formData.disclaimer}
            className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {submitting ? 'Guardando...' : 'Continuar al pago'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </motion.form>
      </div>
    </div>
  );
}
