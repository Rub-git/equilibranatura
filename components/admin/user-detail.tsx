"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft, User, Mail, Calendar, Heart, ClipboardList,
  CreditCard, MessageCircle, Send, AlertCircle, CheckCircle,
  Pause, Play, XCircle, ChevronDown, Activity, TrendingUp, 
  TrendingDown, Minus, Sun, Moon, Sparkles, Users, Crown,
  Lock, StickyNote, Bell, Eye, EyeOff, BookOpen
} from "lucide-react";
import Link from "next/link";
import { Loading } from "@/components/ui/loading";
import { UserStatusBadge, PaymentStatusBadge } from "@/components/ui/status-badge";
import { PhaseBadge } from "@/components/ui/phase-badge";
import { PROGRAM_NAMES, PHASE_NAMES, PHASE_ORDER } from "@/lib/types";
import { format } from "date-fns";
import { es } from "date-fns/locale";

// Badges para niveles de acompañamiento
const LEVEL_BADGES = {
  GRUPAL: { icon: Users, label: 'Grupal', color: 'bg-slate-100 text-slate-700 border-slate-300' },
  INDIVIDUAL: { icon: User, label: 'Individual', color: 'bg-sky-100 text-sky-700 border-sky-300' },
  PREMIUM: { icon: Crown, label: 'Premium', color: 'bg-amber-100 text-amber-700 border-amber-300' }
};

export function UserDetailPage({ userId }: { userId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);
  const [activeTab, setActiveTab] = useState("info");
  const [checkInsData, setCheckInsData] = useState<any>(null);
  const [checkInsLoading, setCheckInsLoading] = useState(false);
  
  // Estados para Premium
  const [newNote, setNewNote] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  useEffect(() => {
    fetchUser();
  }, [userId]);

  useEffect(() => {
    if (activeTab === 'regulation' && !checkInsData) {
      fetchCheckIns();
    }
  }, [activeTab]);

  const fetchCheckIns = async () => {
    setCheckInsLoading(true);
    try {
      const res = await fetch(`/api/admin/users/checkins?userId=${userId}&limit=30`);
      if (res.ok) {
        const data = await res.json();
        setCheckInsData(data);
      }
    } catch (err) {
      console.error(err);
    }
    setCheckInsLoading(false);
  };

  const fetchUser = async () => {
    try {
      const res = await fetch(`/api/admin/users/${userId}`);
      if (res.ok) {
        const data = await res.json();
        setUser(data);
      } else {
        router.push('/admin/usuarios');
      }
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const updateUser = async (updates: any) => {
    setUpdating(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        fetchUser();
      }
    } catch (err) {
      console.error(err);
    }
    setUpdating(false);
  };

  const sendMessage = async () => {
    if (!message?.trim()) return;
    setSendingMessage(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: message }),
      });
      if (res.ok) {
        setMessage("");
        fetchUser();
      }
    } catch (err) {
      console.error(err);
    }
    setSendingMessage(false);
  };

  const saveNote = async () => {
    if (!newNote?.trim()) return;
    setSavingNote(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newNote }),
      });
      if (res.ok) {
        setNewNote("");
        fetchUser();
      }
    } catch (err) {
      console.error(err);
    }
    setSavingNote(false);
  };

  const updateAlert = async (alertId: string, status: string) => {
    try {
      await fetch(`/api/admin/users/${userId}/alerts`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alertId, status }),
      });
      fetchUser();
      if (checkInsData) fetchCheckIns();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <Loading message="Cargando usuario..." />;
  }

  if (!user) return null;

  // Permisos del usuario
  const permissions = user._permissions || {};
  const accessLevel = user._accessLevel || 'GRUPAL';
  const levelBadge = LEVEL_BADGES[accessLevel as keyof typeof LEVEL_BADGES] || LEVEL_BADGES.GRUPAL;
  const LevelIcon = levelBadge.icon;

  const tabs = [
    { id: "info", label: "Información" },
    { id: "health", label: "Formulario de Salud" },
    { id: "regulation", label: "Regulación", restricted: accessLevel === 'GRUPAL' },
    { id: "journal", label: "Diario", restricted: !permissions.canViewIndividualJournal },
    { id: "payments", label: "Pagos" },
    { id: "messages", label: "Mensajes" },
    ...(permissions.canAddNotes ? [{ id: "notes", label: "Notas", premium: true }] : []),
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/admin/usuarios" className="p-2 rounded-lg hover:bg-[#F5EDE6] transition-colors">
          <ArrowLeft className="w-5 h-5 text-[#8B7355]" />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl md:text-3xl font-serif text-[#8B7355]">{user?.name || 'Usuario'}</h1>
            <UserStatusBadge status={user?.status} />
            {/* Badge de nivel de acompañamiento */}
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${levelBadge.color}`}>
              <LevelIcon className="w-3.5 h-3.5" />
              {levelBadge.label}
            </span>
          </div>
          <p className="text-[#5D5348]/70">{user?.email || ''}</p>
        </div>
      </div>
      
      {/* Alertas suaves activas - Solo Premium */}
      {permissions.canReceiveAlerts && user.softAlerts?.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="card bg-amber-50 border-amber-200"
        >
          <div className="flex items-center gap-2 mb-3">
            <Bell className="w-5 h-5 text-amber-600" />
            <h3 className="font-medium text-amber-800">Alertas activas</h3>
          </div>
          <div className="space-y-2">
            {user.softAlerts.map((alert: any) => (
              <div key={alert.id} className="flex items-center justify-between p-3 bg-white/80 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-amber-900">{alert.description}</p>
                  <p className="text-xs text-amber-700/70">
                    Detectada: {format(new Date(alert.createdAt), "d MMM yyyy", { locale: es })}
                  </p>
                </div>
                <div className="flex gap-2">
                  {alert.status === 'ACTIVE' && (
                    <button
                      onClick={() => updateAlert(alert.id, 'ACKNOWLEDGED')}
                      className="text-xs px-3 py-1 bg-amber-200 text-amber-800 rounded hover:bg-amber-300 transition-colors"
                    >
                      Marcar vista
                    </button>
                  )}
                  <button
                    onClick={() => updateAlert(alert.id, 'RESOLVED')}
                    className="text-xs px-3 py-1 bg-emerald-100 text-emerald-700 rounded hover:bg-emerald-200 transition-colors"
                  >
                    Resolver
                  </button>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Quick Actions */}
      <div className="card">
        <h3 className="text-sm font-medium text-[#8B7355] mb-3">Acciones rápidas</h3>
        <div className="flex flex-wrap gap-3">
          {user?.status === 'ACTIVE' ? (
            <button
              onClick={() => updateUser({ status: 'PAUSED' })}
              disabled={updating}
              className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-100 text-yellow-800 rounded-lg hover:bg-yellow-200 transition-colors disabled:opacity-50"
            >
              <Pause className="w-4 h-4" /> Pausar
            </button>
          ) : (
            <button
              onClick={() => updateUser({ status: 'ACTIVE' })}
              disabled={updating}
              className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 text-green-800 rounded-lg hover:bg-green-200 transition-colors disabled:opacity-50"
            >
              <Play className="w-4 h-4" /> Activar
            </button>
          )}
          <button
            onClick={() => updateUser({ status: 'INACTIVE' })}
            disabled={updating || user?.status === 'INACTIVE'}
            className="inline-flex items-center gap-2 px-4 py-2 bg-red-100 text-red-800 rounded-lg hover:bg-red-200 transition-colors disabled:opacity-50"
          >
            <XCircle className="w-4 h-4" /> Dar de baja
          </button>
          <button
            onClick={() => updateUser({ allowThreePayments: !user?.allowThreePayments })}
            disabled={updating}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg transition-colors disabled:opacity-50 ${
              user?.allowThreePayments
                ? 'bg-[#C4785A] text-white'
                : 'bg-[#F5EDE6] text-[#8B7355] hover:bg-[#D4A574]/30'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            {user?.allowThreePayments ? 'Pago 3 cuotas activo' : 'Habilitar 3 cuotas'}
          </button>
          
          <div className="relative inline-block">
            <select
              value={user?.currentPhase || ''}
              onChange={(e) => updateUser({ currentPhase: e.target.value || null })}
              disabled={updating}
              className="appearance-none px-4 py-2 pr-8 bg-[#F5EDE6] text-[#8B7355] rounded-lg cursor-pointer disabled:opacity-50"
            >
              <option value="">Sin fase</option>
              {PHASE_ORDER.map(phase => (
                <option key={phase} value={phase}>{PHASE_NAMES[phase]}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8B7355] pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-[#D4A574]/30">
        <div className="flex gap-6 overflow-x-auto">
          {tabs.map((tab: any) => (
            <button
              key={tab.id}
              onClick={() => !tab.restricted && setActiveTab(tab.id)}
              disabled={tab.restricted}
              className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                tab.restricted 
                  ? 'border-transparent text-[#5D5348]/30 cursor-not-allowed'
                  : activeTab === tab.id
                    ? 'border-[#C4785A] text-[#C4785A]'
                    : 'border-transparent text-[#5D5348]/70 hover:text-[#8B7355]'
              }`}
            >
              {tab.restricted && <Lock className="w-3 h-3" />}
              {tab.premium && <Crown className="w-3 h-3 text-amber-500" />}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'info' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
          <div className="grid sm:grid-cols-2 gap-6">
            <div className="flex items-start gap-3">
              <User className="w-5 h-5 text-[#D4A574] mt-0.5" />
              <div>
                <p className="text-sm text-[#5D5348]/70">Nombre</p>
                <p className="font-medium text-[#8B7355]">{user?.name || '-'}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#D4A574] mt-0.5" />
              <div>
                <p className="text-sm text-[#5D5348]/70">Email</p>
                <p className="font-medium text-[#8B7355]">{user?.email || '-'}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Heart className="w-5 h-5 text-[#D4A574] mt-0.5" />
              <div>
                <p className="text-sm text-[#5D5348]/70">Programa</p>
                <p className="font-medium text-[#8B7355]">
                  {user?.programType ? PROGRAM_NAMES[user.programType as keyof typeof PROGRAM_NAMES] : 'No seleccionado'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-[#D4A574] mt-0.5" />
              <div>
                <p className="text-sm text-[#5D5348]/70">Fecha de registro</p>
                <p className="font-medium text-[#8B7355]">
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('es-MX') : '-'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ClipboardList className="w-5 h-5 text-[#D4A574] mt-0.5" />
              <div>
                <p className="text-sm text-[#5D5348]/70">Formulario completado</p>
                <p className="font-medium text-[#8B7355]">
                  {user?.hasCompletedForm ? 'Sí' : 'No'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CreditCard className="w-5 h-5 text-[#D4A574] mt-0.5" />
              <div>
                <p className="text-sm text-[#5D5348]/70">Ha pagado</p>
                <p className="font-medium text-[#8B7355]">
                  {user?.hasPaid ? 'Sí' : 'No'}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'health' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
          {user?.healthForm ? (
            <div className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div><span className="text-sm text-[#5D5348]/70">Edad:</span> <span className="font-medium text-[#8B7355]">{user.healthForm?.age || '-'}</span></div>
                <div><span className="text-sm text-[#5D5348]/70">Energía:</span> <span className="font-medium text-[#8B7355]">{user.healthForm?.energyLevel || '-'}/10</span></div>
                <div><span className="text-sm text-[#5D5348]/70">Estrés:</span> <span className="font-medium text-[#8B7355]">{user.healthForm?.stressLevel || '-'}/10</span></div>
                <div><span className="text-sm text-[#5D5348]/70">Digestivo:</span> <span className="font-medium text-[#8B7355]">{user.healthForm?.digestiveStatus || '-'}</span></div>
              </div>
              <div>
                <p className="text-sm text-[#5D5348]/70 mb-1">Antecedentes de salud:</p>
                <p className="text-[#5D5348] bg-[#F5EDE6] p-3 rounded-lg">{user.healthForm?.healthHistory || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-[#5D5348]/70 mb-1">Síntomas actuales:</p>
                <p className="text-[#5D5348] bg-[#F5EDE6] p-3 rounded-lg">{user.healthForm?.currentSymptoms || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-[#5D5348]/70 mb-1">Expectativas:</p>
                <p className="text-[#5D5348] bg-[#F5EDE6] p-3 rounded-lg">{user.healthForm?.expectations || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-[#5D5348]/70 mb-1">Tratamientos previos:</p>
                <p className="text-[#5D5348] bg-[#F5EDE6] p-3 rounded-lg">{user.healthForm?.previousTreatments || '-'}</p>
              </div>
            </div>
          ) : (
            <p className="text-[#5D5348]/70 text-center py-8">Formulario no completado aún.</p>
          )}
        </motion.div>
      )}

      {activeTab === 'regulation' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          {/* Banner informativo para usuarios INDIVIDUAL */}
          {accessLevel === 'INDIVIDUAL' && (
            <div className="card bg-sky-50 border-sky-200">
              <div className="flex items-start gap-3">
                <Eye className="w-5 h-5 text-sky-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-sky-800 mb-1">Información para sesiones quincenales</h4>
                  <p className="text-sm text-sky-700/80">
                    Revisa los patrones de check-in y el diario antes de cada sesión individual para 
                    personalizar el acompañamiento. Esta información te permite entender el estado del 
                    usuario y ajustar las recomendaciones dentro del sistema.
                  </p>
                  <p className="text-xs text-sky-600/70 mt-2 italic">
                    Plan Individual: acompañamiento quincenal con soporte prioritario (24-48h).
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Banner informativo para usuarios PREMIUM */}
          {accessLevel === 'PREMIUM' && (
            <div className="card bg-amber-50 border-amber-200">
              <div className="flex items-start gap-3">
                <Crown className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-amber-800 mb-1">Lectura activa y acompañamiento proactivo</h4>
                  <p className="text-sm text-amber-700/80">
                    Haz <strong>lectura activa</strong> de los check-ins y el diario para las sesiones semanales. 
                    Puedes <strong>contactar proactivamente</strong> si detectas patrones que requieren atención. 
                    Las alertas suaves te ayudan a identificar señales importantes.
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className="text-xs px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full">Sesiones semanales</span>
                    <span className="text-xs px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full">Mensajería 12-24h</span>
                    <span className="text-xs px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full">Contacto proactivo</span>
                    <span className="text-xs px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full">Notas privadas</span>
                  </div>
                  <p className="text-xs text-amber-600/70 mt-2 italic">
                    Recuerda: el objetivo es la autonomía del usuario. El acompañamiento cercano tiene límites saludables.
                  </p>
                </div>
              </div>
            </div>
          )}

          {checkInsLoading ? (
            <Loading message="Cargando datos de regulación..." />
          ) : checkInsData?.accessLevel === 'GRUPAL' || checkInsData?.message ? (
            /* Usuario GRUPAL - Sin acceso a datos individuales */
            <div className="card text-center py-12 bg-slate-50 border-slate-200">
              <Users className="w-16 h-16 mx-auto text-slate-400 mb-4" />
              <h3 className="text-lg font-semibold text-slate-700 mb-2">Nivel Grupal</h3>
              <p className="text-slate-600 mb-4 max-w-md mx-auto">
                {checkInsData?.message || 'Este usuario tiene nivel Grupal. Los datos individuales de regulación no están disponibles.'}
              </p>
              <p className="text-sm text-slate-500">
                Para usuarios Grupales, solo puedes ver estadísticas agregadas del programa completo.
              </p>
              <Link 
                href="/admin" 
                className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors text-sm"
              >
                <Activity className="w-4 h-4" />
                Ver estadísticas del grupo
              </Link>
            </div>
          ) : !checkInsData || checkInsData.checkIns?.length === 0 ? (
            <div className="card text-center py-8">
              <Activity className="w-12 h-12 mx-auto text-[#D4A574]/50 mb-3" />
              <p className="text-[#5D5348]/70">Sin check-ins registrados aún.</p>
            </div>
          ) : (
            <>
              {/* Patrones */}
              {checkInsData.patterns && checkInsData.patterns.totalCheckIns >= 3 && (
                <div className="card">
                  <h3 className="text-lg font-semibold text-[#8B7355] mb-4 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-[#C4785A]" />
                    Análisis de patrones
                  </h3>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div className="p-4 bg-[#F5EDE6] rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        {checkInsData.patterns.trend === 'MEJORANDO' && <TrendingUp className="w-5 h-5 text-emerald-600" />}
                        {checkInsData.patterns.trend === 'REQUIERE_ATENCION' && <TrendingDown className="w-5 h-5 text-amber-600" />}
                        {checkInsData.patterns.trend === 'ESTABLE' && <Minus className="w-5 h-5 text-sky-600" />}
                        <span className="text-sm font-medium text-[#8B7355]">
                          {checkInsData.patterns.trend === 'MEJORANDO' ? 'Mejorando' :
                           checkInsData.patterns.trend === 'REQUIERE_ATENCION' ? 'Requiere atención' : 'Estable'}
                        </span>
                      </div>
                      <p className="text-xs text-[#5D5348]/70">Tendencia general</p>
                    </div>
                    <div className="p-4 bg-[#F5EDE6] rounded-lg">
                      <div className="text-2xl font-bold text-[#C4785A] mb-1">{checkInsData.patterns.consistency}%</div>
                      <p className="text-xs text-[#5D5348]/70">Consistencia semanal</p>
                    </div>
                    <div className="p-4 bg-[#F5EDE6] rounded-lg">
                      <div className="text-2xl font-bold text-[#8B7355] mb-1">{checkInsData.patterns.avgEnergy}/5</div>
                      <p className="text-xs text-[#5D5348]/70">Energía promedio</p>
                    </div>
                    <div className="p-4 bg-[#F5EDE6] rounded-lg">
                      <div className="text-2xl font-bold text-[#8B7355] mb-1">{checkInsData.patterns.avgEmotional}/5</div>
                      <p className="text-xs text-[#5D5348]/70">Bienestar emocional</p>
                    </div>
                  </div>
                  
                  {/* Distribución */}
                  <div className="space-y-3">
                    <p className="text-sm font-medium text-[#5D5348]">Distribución de días ({checkInsData.patterns.totalCheckIns} check-ins):</p>
                    <div className="flex gap-2 h-8 rounded-lg overflow-hidden">
                      {checkInsData.patterns.capacityDistribution.BAJA > 0 && (
                        <div 
                          className="bg-amber-200 flex items-center justify-center text-xs font-medium text-amber-800"
                          style={{ flex: checkInsData.patterns.capacityDistribution.BAJA }}
                        >
                          {checkInsData.patterns.capacityDistribution.BAJA}
                        </div>
                      )}
                      {checkInsData.patterns.capacityDistribution.MEDIA > 0 && (
                        <div 
                          className="bg-sky-200 flex items-center justify-center text-xs font-medium text-sky-800"
                          style={{ flex: checkInsData.patterns.capacityDistribution.MEDIA }}
                        >
                          {checkInsData.patterns.capacityDistribution.MEDIA}
                        </div>
                      )}
                      {checkInsData.patterns.capacityDistribution.BUENA > 0 && (
                        <div 
                          className="bg-emerald-200 flex items-center justify-center text-xs font-medium text-emerald-800"
                          style={{ flex: checkInsData.patterns.capacityDistribution.BUENA }}
                        >
                          {checkInsData.patterns.capacityDistribution.BUENA}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-4 text-xs text-[#5D5348]/70">
                      <span className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-amber-200" /> Regulación</span>
                      <span className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-sky-200" /> Equilibrio</span>
                      <span className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-emerald-200" /> Fluidez</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Historial de check-ins */}
              <div className="card">
                <h3 className="text-lg font-semibold text-[#8B7355] mb-4">Historial de check-ins</h3>
                <div className="space-y-2 max-h-[400px] overflow-y-auto">
                  {checkInsData.checkIns.map((checkIn: any) => (
                    <div 
                      key={checkIn.id}
                      className={`p-3 rounded-lg border flex items-center justify-between ${
                        checkIn.capacityLevel === 'BAJA' ? 'bg-amber-50 border-amber-200' :
                        checkIn.capacityLevel === 'MEDIA' ? 'bg-sky-50 border-sky-200' :
                        'bg-emerald-50 border-emerald-200'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {checkIn.capacityLevel === 'BAJA' && <Moon className="w-4 h-4 text-amber-600" />}
                        {checkIn.capacityLevel === 'MEDIA' && <Sun className="w-4 h-4 text-sky-600" />}
                        {checkIn.capacityLevel === 'BUENA' && <Sparkles className="w-4 h-4 text-emerald-600" />}
                        <div>
                          <p className="text-sm font-medium">
                            {format(new Date(checkIn.checkInDate), "EEEE d MMM", { locale: es })}
                          </p>
                          <p className="text-xs text-[#5D5348]/70">
                            {checkIn.capacityLevel === 'BAJA' ? 'Día de regulación' :
                             checkIn.capacityLevel === 'MEDIA' ? 'Día de equilibrio' : 'Día de fluidez'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-[#5D5348]/70">
                        <span>⚡ {checkIn.energyLevel}</span>
                        <span>💨 {checkIn.stressLevel}</span>
                        <span>💚 {checkIn.emotionalState}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </motion.div>
      )}

      {activeTab === 'payments' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          {(user?.payments ?? []).length === 0 ? (
            <div className="card text-center py-8">
              <p className="text-[#5D5348]/70">Sin pagos registrados.</p>
            </div>
          ) : (
            (user?.payments ?? []).map((payment: any, i: number) => (
              <div key={payment?.id || i} className="card flex items-center justify-between">
                <div>
                  <p className="font-medium text-[#8B7355]">${payment?.amount?.toFixed?.(2) || '0.00'}</p>
                  <p className="text-sm text-[#5D5348]/70">
                    {payment?.totalInstallments > 1 ? `Cuota ${payment?.installmentNumber}/${payment?.totalInstallments}` : 'Pago único'}
                  </p>
                </div>
                <div className="text-right">
                  <PaymentStatusBadge status={payment?.status} />
                  <p className="text-xs text-[#5D5348]/50 mt-1">
                    {payment?.paidAt ? new Date(payment.paidAt).toLocaleDateString('es-MX') : 
                     payment?.dueDate ? `Vence: ${new Date(payment.dueDate).toLocaleDateString('es-MX')}` : ''}
                  </p>
                </div>
              </div>
            ))
          )}
        </motion.div>
      )}

      {activeTab === 'messages' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
          <div className="space-y-4 max-h-[400px] overflow-y-auto mb-4">
            {(user?.messages ?? []).length === 0 ? (
              <p className="text-[#5D5348]/70 text-center py-8">Sin mensajes aún.</p>
            ) : (
              (user?.messages ?? []).map((msg: any, i: number) => (
                <div key={msg?.id || i} className={`flex ${msg?.isFromUser ? 'justify-start' : 'justify-end'}`}>
                  <div className={`max-w-[80%] p-3 rounded-lg ${msg?.isFromUser ? 'bg-[#F5EDE6]' : 'bg-[#C4785A] text-white'}`}>
                    <p className="text-sm">{msg?.content || ''}</p>
                    <p className={`text-xs mt-1 ${msg?.isFromUser ? 'text-[#5D5348]/50' : 'text-white/60'}`}>
                      {msg?.createdAt ? new Date(msg.createdAt).toLocaleString('es-MX') : ''}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="flex gap-3">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Escribe un mensaje..."
              className="input-field flex-1"
            />
            <button
              onClick={sendMessage}
              disabled={sendingMessage || !message?.trim()}
              className="btn-primary px-4 disabled:opacity-50"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </motion.div>
      )}

      {/* Tab de Diario - Solo para Individual y Premium */}
      {activeTab === 'journal' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          {/* Banner informativo para usuarios INDIVIDUAL */}
          {accessLevel === 'INDIVIDUAL' && permissions.canViewIndividualJournal && (
            <div className="card bg-sky-50 border-sky-200">
              <div className="flex items-start gap-3">
                <BookOpen className="w-5 h-5 text-sky-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-sky-800 mb-1">Diario para preparar sesiones</h4>
                  <p className="text-sm text-sky-700/80">
                    El diario del usuario te ayuda a comprender su proceso emocional y físico. 
                    Úsalo junto con los check-ins para preparar las sesiones quincenales y hacer ajustes personalizados.
                  </p>
                  <p className="text-xs text-sky-600/70 mt-2 italic">
                    Nota: En el plan Individual no se responde al diario directamente. Las reflexiones se discuten en las sesiones.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Banner informativo para usuarios PREMIUM */}
          {accessLevel === 'PREMIUM' && permissions.canViewIndividualJournal && (
            <div className="card bg-amber-50 border-amber-200">
              <div className="flex items-start gap-3">
                <BookOpen className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-amber-800 mb-1">Diario con lectura activa</h4>
                  <p className="text-sm text-amber-700/80">
                    Haz <strong>lectura activa</strong> del diario para las sesiones semanales. 
                    En este nivel puedes responder al diario si lo consideras oportuno, y usar las entradas 
                    para identificar patrones que ameriten contacto proactivo.
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className="text-xs px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full">Lectura activa</span>
                    <span className="text-xs px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full">Respuesta opcional</span>
                    <span className="text-xs px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full">Detectar patrones</span>
                  </div>
                  <p className="text-xs text-amber-600/70 mt-2 italic">
                    Usa las notas privadas para registrar observaciones. No es necesario responder a cada entrada.
                  </p>
                </div>
              </div>
            </div>
          )}

          {!permissions.canViewIndividualJournal ? (
            <div className="card text-center py-8">
              <Lock className="w-12 h-12 mx-auto text-slate-300 mb-3" />
              <p className="text-[#5D5348]/70">
                El diario no está disponible para usuarios del nivel Grupal.
              </p>
            </div>
          ) : (user?.journalEntries ?? []).length === 0 ? (
            <div className="card text-center py-8">
              <BookOpen className="w-12 h-12 mx-auto text-[#D4A574]/50 mb-3" />
              <p className="text-[#5D5348]/70">El usuario no ha escrito en su diario aún.</p>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 mb-2">
                <BookOpen className="w-5 h-5 text-[#C4785A]" />
                <h3 className="text-lg font-semibold text-[#8B7355]">Entradas del diario</h3>
                {permissions.canRespondToJournal && (
                  <span className="text-xs px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full ml-auto">
                    Premium: Puedes responder
                  </span>
                )}
              </div>
              {(user?.journalEntries ?? []).map((entry: any, i: number) => (
                <div key={entry?.id || i} className="card bg-white/70">
                  <div className="flex items-center gap-2 text-sm text-[#5D5348]/50 mb-3">
                    <Calendar className="w-4 h-4" />
                    {entry?.createdAt ? format(new Date(entry.createdAt), "EEEE d 'de' MMMM yyyy", { locale: es }) : ''}
                  </div>
                  <p className="text-[#5D5348] whitespace-pre-wrap leading-relaxed">{entry?.content || ''}</p>
                </div>
              ))}
            </>
          )}
        </motion.div>
      )}

      {/* Tab de Notas del Facilitador - Solo Premium */}
      {activeTab === 'notes' && permissions.canAddNotes && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          <div className="card border-amber-200 bg-amber-50/30">
            <div className="flex items-center gap-2 mb-3">
              <StickyNote className="w-5 h-5 text-amber-600" />
              <h3 className="font-semibold text-amber-900">Notas privadas del facilitador</h3>
            </div>
            <p className="text-sm text-amber-800/70 mb-4">
              Estas notas son privadas y solo visibles para el equipo de facilitación.
            </p>
            <textarea
              rows={3}
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Añadir una observación o nota sobre este usuario..."
              className="input-field resize-none mb-3"
            />
            <button
              onClick={saveNote}
              disabled={savingNote || !newNote?.trim()}
              className="btn-primary text-sm disabled:opacity-50"
            >
              {savingNote ? 'Guardando...' : 'Guardar nota'}
            </button>
          </div>

          {/* Historial de notas */}
          {(user?.facilitatorNotes ?? []).length > 0 && (
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-[#5D5348]/70">Notas anteriores</h4>
              {(user?.facilitatorNotes ?? []).map((note: any, i: number) => (
                <div key={note?.id || i} className="card bg-white/80">
                  <p className="text-[#5D5348] text-sm">{note?.content || ''}</p>
                  <p className="text-xs text-[#5D5348]/50 mt-2">
                    {note?.createdAt ? format(new Date(note.createdAt), "d MMM yyyy, HH:mm", { locale: es }) : ''}
                  </p>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
