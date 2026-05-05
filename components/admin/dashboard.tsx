"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Users, DollarSign, CheckCircle, Clock, TrendingUp } from "lucide-react";
import { Loading } from "@/components/ui/loading";
import { PROGRAM_NAMES, PHASE_NAMES } from "@/lib/types";

export function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("/api/admin/stats");
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchStats();
  }, []);

  if (loading) {
    return <Loading message="Cargando estadísticas..." />;
  }

  const statCards = [
    { label: "Total usuarios", value: stats?.totalUsers || 0, icon: Users, color: "bg-blue-100 text-blue-600" },
    { label: "Usuarios activos", value: stats?.activeUsers || 0, icon: CheckCircle, color: "bg-green-100 text-green-600" },
    { label: "Ingresos totales", value: `$${(stats?.totalRevenue || 0).toFixed(2)}`, icon: DollarSign, color: "bg-[#D4A574]/20 text-[#C4785A]" },
    { label: "Pagos pendientes", value: stats?.pendingPayments || 0, icon: Clock, color: "bg-yellow-100 text-yellow-600" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-serif text-[#8B7355] mb-2">Dashboard</h1>
        <p className="text-[#5D5348]/70">Resumen general del programa</p>
      </div>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card"
          >
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-lg ${stat.color} flex items-center justify-center`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-[#5D5348]/70">{stat.label}</p>
                <p className="text-2xl font-bold text-[#8B7355]">{stat.value}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Distribution Charts */}
      <div className="grid md:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card"
        >
          <h2 className="text-lg font-semibold text-[#8B7355] mb-4">Distribución por programa</h2>
          <div className="space-y-3">
            {(stats?.programCounts ?? []).map((item: any) => {
              const programName = item?.programType ? PROGRAM_NAMES[item.programType as keyof typeof PROGRAM_NAMES] : 'Desconocido';
              const count = item?._count || 0;
              const percentage = stats?.totalUsers ? Math.round((count / stats.totalUsers) * 100) : 0;
              return (
                <div key={item?.programType || 'unknown'}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-[#5D5348]">{programName}</span>
                    <span className="text-[#5D5348]/70">{count} ({percentage}%)</span>
                  </div>
                  <div className="h-2 bg-[#F5EDE6] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#C4785A] rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {(stats?.programCounts ?? []).length === 0 && (
              <p className="text-sm text-[#5D5348]/50">Sin datos aún</p>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="card"
        >
          <h2 className="text-lg font-semibold text-[#8B7355] mb-4">Distribución por fase</h2>
          <div className="space-y-3">
            {(stats?.phaseCounts ?? []).map((item: any) => {
              const phaseName = item?.currentPhase ? PHASE_NAMES[item.currentPhase as keyof typeof PHASE_NAMES] : 'Desconocido';
              const count = item?._count || 0;
              const activeUsers = stats?.activeUsers || 1;
              const percentage = Math.round((count / activeUsers) * 100);
              return (
                <div key={item?.currentPhase || 'unknown'}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-[#5D5348]">{phaseName}</span>
                    <span className="text-[#5D5348]/70">{count} ({percentage}%)</span>
                  </div>
                  <div className="h-2 bg-[#F5EDE6] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#8B9A7D] rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {(stats?.phaseCounts ?? []).length === 0 && (
              <p className="text-sm text-[#5D5348]/50">Sin datos aún</p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
