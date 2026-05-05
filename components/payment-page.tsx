"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { CreditCard, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { Loading } from "@/components/ui/loading";
import { PROGRAM_PRICES, PROGRAM_NAMES } from "@/lib/types";

export function PaymentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [selectedPlan, setSelectedPlan] = useState<string>("single");
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const checkUser = async () => {
      try {
        const res = await fetch("/api/user");
        if (res.ok) {
          const userData = await res.json();
          if (!userData?.programType) {
            router.replace("/seleccionar-programa");
            return;
          }
          if (!userData?.hasCompletedForm) {
            router.replace("/formulario-salud");
            return;
          }
          if (userData?.hasPaid) {
            router.replace("/dashboard");
            return;
          }
          setUser(userData);
        }
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    checkUser();
  }, [router]);

  const handlePayment = async () => {
    setError("");
    setProcessing(true);

    try {
      const res = await fetch("/api/payments/create-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentPlan: selectedPlan }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || "Error al procesar");
      }

      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (err: any) {
      setError(err?.message || "Error al procesar el pago");
      setProcessing(false);
    }
  };

  if (loading) {
    return <Loading message="Cargando..." />;
  }

  const programType = user?.programType || 'INDIVIDUAL';
  const totalPrice = PROGRAM_PRICES[programType as keyof typeof PROGRAM_PRICES] || 397;
  const programName = PROGRAM_NAMES[programType as keyof typeof PROGRAM_NAMES] || 'Individual Base';

  const paymentOptions = [
    {
      id: "single",
      name: "Pago único",
      description: "Paga el 100% ahora",
      amount: totalPrice,
      savings: null,
    },
    {
      id: "two",
      name: "2 cuotas",
      description: "50% ahora, 50% en 30 días",
      amount: Math.round(totalPrice / 2),
      perMonth: true,
    },
  ];

  if (user?.allowThreePayments) {
    paymentOptions.push({
      id: "three",
      name: "3 cuotas",
      description: "Dividido en 3 pagos mensuales",
      amount: Math.round(totalPrice / 3),
      perMonth: true,
    });
  }

  return (
    <div className="section-container">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#8B9A7D]/10 text-[#6B7A5D] text-sm mb-4">
            <CreditCard className="w-4 h-4" />
            Paso 3 de 3
          </span>
          <h1 className="text-3xl md:text-4xl font-serif text-[#8B7355] mb-4">
            Completa tu inscripción
          </h1>
          <p className="text-[#5D5348]/80">
            Has seleccionado: <strong>{programName}</strong>
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card mb-6"
        >
          <h2 className="text-xl font-semibold text-[#8B7355] mb-6">Elige tu plan de pago</h2>
          
          <div className="space-y-4 mb-6">
            {paymentOptions.map((option) => (
              <div
                key={option.id}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  selectedPlan === option.id
                    ? 'border-[#C4785A] bg-[#FDF8F4]'
                    : 'border-[#D4A574]/30 hover:border-[#D4A574]'
                }`}
                onClick={() => setSelectedPlan(option.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      selectedPlan === option.id ? 'border-[#C4785A]' : 'border-[#D4A574]'
                    }`}>
                      {selectedPlan === option.id && (
                        <div className="w-3 h-3 rounded-full bg-[#C4785A]" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-[#8B7355]">{option.name}</p>
                      <p className="text-sm text-[#5D5348]/70">{option.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-[#C4785A]">
                      ${option.amount}
                      {option.perMonth && <span className="text-sm font-normal"> /cuota</span>}
                    </p>
                    {option.id === 'single' && (
                      <p className="text-xs text-[#5D5348]/60">Total: ${totalPrice}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-[#F5EDE6] p-4 rounded-lg mb-6">
            <div className="flex justify-between items-center">
              <span className="text-[#8B7355] font-medium">Total del programa:</span>
              <span className="text-xl font-bold text-[#C4785A]">${totalPrice} USD</span>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-600 text-sm mb-4">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}

          <button
            onClick={handlePayment}
            disabled={processing}
            className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {processing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Procesando...
              </>
            ) : (
              <>
                <CreditCard className="w-4 h-4" />
                Proceder al pago
              </>
            )}
          </button>

          <p className="text-xs text-[#5D5348]/60 text-center mt-4">
            Pago seguro procesado por Stripe. Tus datos están protegidos.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
