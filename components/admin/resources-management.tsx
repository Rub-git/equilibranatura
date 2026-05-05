"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, FileText, Video, Headphones, Trash2, Upload, X, AlertCircle, CheckSquare, Eye, EyeOff, Star } from "lucide-react";
import { Loading } from "@/components/ui/loading";
import { PHASE_NAMES, PHASE_ORDER } from "@/lib/types";

const typeOptions = [
  { value: 'PDF', label: 'PDF', icon: FileText },
  { value: 'VIDEO', label: 'Video', icon: Video },
  { value: 'AUDIO', label: 'Audio', icon: Headphones },
  { value: 'CHECKLIST', label: 'Checklist', icon: CheckSquare },
];

const visibilityOptions = [
  { value: 'PRIMARY', label: 'Principal', description: 'Visible por defecto', icon: Star },
  { value: 'SECONDARY', label: 'Secundario', description: 'Visible como apoyo', icon: Eye },
  { value: 'HIDDEN', label: 'Oculto', description: 'Accesible bajo "ver más"', icon: EyeOff },
];

export function ResourcesManagement() {
  const [loading, setLoading] = useState(true);
  const [resources, setResources] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [selectedPhase, setSelectedPhase] = useState<string>("");
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "PDF",
    phase: "RESET",
    fileUrl: "",
    visibility: "PRIMARY",
  });

  useEffect(() => {
    fetchResources();
  }, [selectedPhase]);

  const fetchResources = async () => {
    setLoading(true);
    try {
      const params = selectedPhase ? `?phase=${selectedPhase}` : '';
      const res = await fetch(`/api/admin/resources${params}`);
      if (res.ok) {
        const data = await res.json();
        setResources(data ?? []);
      }
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data?.error || "Error al crear");
      }

      setFormData({ title: "", description: "", type: "PDF", phase: "RESET", fileUrl: "", visibility: "PRIMARY" });
      setShowForm(false);
      fetchResources();
    } catch (err: any) {
      setError(err?.message || "Error al crear recurso");
    }
    setSubmitting(false);
  };

  const deleteResource = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este recurso?')) return;
    
    try {
      const res = await fetch(`/api/admin/resources/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchResources();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-serif text-[#8B7355] mb-2">Recursos</h1>
          <p className="text-[#5D5348]/70">Gestiona los recursos del programa por fase</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Agregar
        </button>
      </div>

      {/* Filter by phase */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setSelectedPhase("")}
          className={`px-4 py-2 rounded-lg transition-colors ${
            selectedPhase === "" ? 'bg-[#C4785A] text-white' : 'bg-[#F5EDE6] text-[#8B7355] hover:bg-[#D4A574]/30'
          }`}
        >
          Todas
        </button>
        {PHASE_ORDER.map(phase => (
          <button
            key={phase}
            onClick={() => setSelectedPhase(phase)}
            className={`px-4 py-2 rounded-lg transition-colors ${
              selectedPhase === phase ? 'bg-[#C4785A] text-white' : 'bg-[#F5EDE6] text-[#8B7355] hover:bg-[#D4A574]/30'
            }`}
          >
            {PHASE_NAMES[phase as keyof typeof PHASE_NAMES]}
          </button>
        ))}
      </div>

      {/* Add Resource Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-[#8B7355]">Agregar recurso</h2>
              <button onClick={() => setShowForm(false)} className="p-1 hover:bg-[#F5EDE6] rounded">
                <X className="w-5 h-5 text-[#5D5348]" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#8B7355] mb-1">Título *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="input-field"
                  placeholder="Nombre del recurso"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#8B7355] mb-1">Descripción</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input-field resize-none"
                  placeholder="Descripción breve (opcional)"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#8B7355] mb-1">Tipo *</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="input-field"
                  >
                    {typeOptions.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#8B7355] mb-1">Fase *</label>
                  <select
                    value={formData.phase}
                    onChange={(e) => setFormData({ ...formData, phase: e.target.value })}
                    className="input-field"
                  >
                    {PHASE_ORDER.map(phase => (
                      <option key={phase} value={phase}>{PHASE_NAMES[phase as keyof typeof PHASE_NAMES]}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#8B7355] mb-1">Visibilidad *</label>
                <select
                  value={formData.visibility}
                  onChange={(e) => setFormData({ ...formData, visibility: e.target.value })}
                  className="input-field"
                >
                  {visibilityOptions.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label} - {opt.description}</option>
                  ))}
                </select>
                <p className="text-xs text-[#5D5348]/60 mt-1">
                  Principal: visible por defecto · Secundario: recurso de apoyo · Oculto: bajo &quot;ver más&quot;
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#8B7355] mb-1">URL del archivo *</label>
                <input
                  type="url"
                  required
                  value={formData.fileUrl}
                  onChange={(e) => setFormData({ ...formData, fileUrl: e.target.value })}
                  className="input-field"
                  placeholder="https://..."
                />
                <p className="text-xs text-[#5D5348]/60 mt-1">
                  Ingresa la URL directa al archivo (PDF, video, audio)
                </p>
              </div>

              {error && (
                <div className="flex items-center gap-2 text-red-600 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  {error}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="btn-outline flex-1"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary flex-1 disabled:opacity-50"
                >
                  {submitting ? 'Guardando...' : 'Guardar'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Resources List */}
      {loading ? (
        <Loading message="Cargando recursos..." />
      ) : resources?.length === 0 ? (
        <div className="card text-center py-12">
          <FileText className="w-16 h-16 text-[#D4A574]/50 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-[#8B7355] mb-2">Sin recursos</h3>
          <p className="text-[#5D5348]/70">No hay recursos para esta fase aún.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {resources.map((resource, i) => {
            const TypeIcon = typeOptions.find(t => t.value === resource?.type)?.icon || FileText;
            const visibilityInfo = visibilityOptions.find(v => v.value === resource?.visibility);
            const VisibilityIcon = visibilityInfo?.icon || Eye;
            return (
              <motion.div
                key={resource?.id || i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className={`card flex items-center gap-4 ${
                  resource?.visibility === 'HIDDEN' ? 'opacity-60' : ''
                }`}
              >
                <div className="w-10 h-10 rounded-lg bg-[#D4A574]/20 flex items-center justify-center flex-shrink-0">
                  <TypeIcon className="w-5 h-5 text-[#C4785A]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-[#8B7355] truncate">{resource?.title || 'Sin título'}</p>
                  <div className="flex items-center gap-2 text-sm text-[#5D5348]/70">
                    <span>{PHASE_NAMES[resource?.phase as keyof typeof PHASE_NAMES] || resource?.phase}</span>
                    <span>•</span>
                    <span>{resource?.type || 'Desconocido'}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <VisibilityIcon className="w-3 h-3" />
                      {visibilityInfo?.label || 'Principal'}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => deleteResource(resource?.id)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
