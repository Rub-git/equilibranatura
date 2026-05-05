"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { CreditCard, CheckCircle, Clock, AlertCircle, Loader2 } from "lucide-react";
import { Loading } from "@/components/ui/loading";
import { PaymentStatusBadge } from "@/components/ui/status-badge";

export function PaymentsHistoryPage() {
  const [loading, setLoading] = useState(true);
  const [payments, setPayments] = useState<any[]>([]);
  const [processing, setProcessing] = useState<string | null>(null);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      const res = await fetch("/api/payments/history");
      if (res.ok) {
        const data = await res.json();
        setPayments(data ?? []);
      }
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const handlePayInstallment = async (paymentId: string) => {
    setProcessing(paymentId);
    try {
      const res = await fetch("/api/payments/pay-installment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentId }),
      });

      const data = await res.json();
      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      console.error(err);
    }
    setProcessing(null);
  };

  if (loading) {
    return <Loading message="Cargando pagos..." />;
  }

  const completedTotal = (payments ?? []).filter(p => p?.status === 'COMPLETED').reduce((sum, p) => sum + (p?.amount || 0), 0);
  const pendingTotal = (payments ?? []).filter(p => p?.status === 'PENDING').reduce((sum, p) => sum + (p?.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-serif text-[#8B7355] mb-2">Mis Pagos</h1>
        <p className="text-[#5D5348]/70">
          Historial de pagos y cuotas pendientes.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid sm:grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card bg-green-50"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-green-600">Total pagado</p>
              <p className="text-2xl font-bold text-green-700">${completedTotal.toFixed(2)}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card bg-yellow-50"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center">
              <Clock className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-yellow-600">Pendiente</p>
              <p className="text-2xl font-bold text-yellow-700">${pendingTotal.toFixed(2)}</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Payments List */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-[#8B7355]">Historial de pagos</h2>
        
        {payments?.length === 0 ? (
          <div className="card text-center py-8">
            <CreditCard className="w-12 h-12 text-[#D4A574]/50 mx-auto mb-3" />
            <p className="text-[#5D5348]/70">Aún no tienes pagos registrados.</p>
          </div>
        ) : (
          payments.map((payment, i) => (
            <motion.div
              key={payment?.id || i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card flex flex-col sm:flex-row sm:items-center gap-4"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-[#8B7355]">
                    ${payment?.amount?.toFixed?.(2) || '0.00'} USD
                  </span>
                  <PaymentStatusBadge status={payment?.status} />
                </div>
                <p className="text-sm text-[#5D5348]/70">
                  {payment?.totalInstallments > 1 
                    ? `Cuota ${payment?.installmentNumber} de ${payment?.totalInstallments}`
                    : 'Pago único'
                  }
                </p>
                {payment?.dueDate && payment?.status === 'PENDING' && (
                  <p className="text-xs text-yellow-600 mt-1">
                    Vence: {new Date(payment.dueDate).toLocaleDateString('es-MX')}
                  </p>
                )}
                {payment?.paidAt && (
                  <p className="text-xs text-[#5D5348]/50 mt-1">
                    Pagado: {new Date(payment.paidAt).toLocaleDateString('es-MX')}
                  </p>
                )}
              </div>

              {payment?.status === 'PENDING' && (
                <button
                  onClick={() => handlePayInstallment(payment.id)}
                  disabled={processing === payment?.id}
                  className="btn-primary text-sm py-2 disabled:opacity-50"
                >
                  {processing === payment?.id ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Procesando...</>
                  ) : (
                    'Pagar ahora'
                  )}
                </button>
              )}
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
