"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Users, Search, Filter, ChevronRight, Eye } from "lucide-react";
import Link from "next/link";
import { Loading } from "@/components/ui/loading";
import { UserStatusBadge, PaymentStatusBadge } from "@/components/ui/status-badge";
import { PhaseBadge } from "@/components/ui/phase-badge";
import { PROGRAM_NAMES } from "@/lib/types";

export function UsersPage() {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [programFilter, setProgramFilter] = useState("");

  useEffect(() => {
    fetchUsers();
  }, [search, statusFilter, programFilter]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (statusFilter) params.append('status', statusFilter);
      if (programFilter) params.append('programType', programFilter);

      const res = await fetch(`/api/admin/users?${params}`);
      if (res.ok) {
        const data = await res.json();
        setUsers(data ?? []);
      }
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const getPaymentStatus = (payments: any[]) => {
    if (!payments?.length) return 'SIN_PAGOS';
    const hasPending = payments.some(p => p?.status === 'PENDING');
    const allCompleted = payments.every(p => p?.status === 'COMPLETED');
    if (allCompleted) return 'COMPLETO';
    if (hasPending) return 'PARCIAL';
    return 'PENDIENTE';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-serif text-[#8B7355] mb-2">Usuarios</h1>
        <p className="text-[#5D5348]/70">Gestión de usuarios registrados</p>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#D4A574]" />
            <input
              type="text"
              placeholder="Buscar por nombre o email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-11"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field md:w-40"
          >
            <option value="">Todos los estados</option>
            <option value="ACTIVE">Activo</option>
            <option value="PAUSED">Pausado</option>
            <option value="INACTIVE">Inactivo</option>
          </select>
          <select
            value={programFilter}
            onChange={(e) => setProgramFilter(e.target.value)}
            className="input-field md:w-40"
          >
            <option value="">Todos los programas</option>
            <option value="GRUPAL">Grupal</option>
            <option value="INDIVIDUAL">Individual</option>
            <option value="PREMIUM">Premium</option>
          </select>
        </div>
      </div>

      {/* Users List */}
      {loading ? (
        <Loading message="Cargando usuarios..." />
      ) : users?.length === 0 ? (
        <div className="card text-center py-12">
          <Users className="w-16 h-16 text-[#D4A574]/50 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-[#8B7355] mb-2">No se encontraron usuarios</h3>
          <p className="text-[#5D5348]/70">Intenta con otros filtros de búsqueda.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {users.map((user, i) => {
            const paymentStatus = getPaymentStatus(user?.payments);
            return (
              <motion.div
                key={user?.id || i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Link
                  href={`/admin/usuarios/${user?.id}`}
                  className="card flex items-center gap-4 hover:shadow-md transition-shadow"
                >
                  <div className="w-10 h-10 rounded-full bg-[#D4A574]/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-[#8B7355] font-medium">
                      {user?.name?.charAt?.(0)?.toUpperCase?.() || 'U'}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-[#8B7355]">{user?.name || 'Sin nombre'}</span>
                      <UserStatusBadge status={user?.status} />
                    </div>
                    <p className="text-sm text-[#5D5348]/70 truncate">{user?.email || ''}</p>
                  </div>
                  <div className="hidden sm:block">
                    {user?.programType && (
                      <span className="text-sm text-[#5D5348]/70">
                        {PROGRAM_NAMES[user.programType as keyof typeof PROGRAM_NAMES] || user.programType}
                      </span>
                    )}
                  </div>
                  <div className="hidden md:block">
                    <PhaseBadge phase={user?.currentPhase} />
                  </div>
                  <div className="hidden lg:block">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      paymentStatus === 'COMPLETO' ? 'bg-green-100 text-green-800' :
                      paymentStatus === 'PARCIAL' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {paymentStatus === 'COMPLETO' ? 'Pago completo' :
                       paymentStatus === 'PARCIAL' ? 'Pago parcial' :
                       paymentStatus === 'SIN_PAGOS' ? 'Sin pagos' : 'Pendiente'}
                    </span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#D4A574] flex-shrink-0" />
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
