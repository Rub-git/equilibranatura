"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { CheckCircle, ArrowRight } from "lucide-react";
import Link from "next/link";

export function PaymentSuccess() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams?.get('session_id');

  useEffect(() => {
    // Could verify session here if needed
  }, [sessionId]);

  return (
    <div className="section-container">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-lg mx-auto text-center"
      >
        <div className="card py-12">
          <div className="w-20 h-20 rounded-full bg-[#8B9A7D]/20 flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-[#8B9A7D]" />
          </div>
          <h1 className="text-3xl font-serif text-[#8B7355] mb-4">
            ¡Pago exitoso!
          </h1>
          <p className="text-[#5D5348]/80 mb-8">
            Gracias por tu confianza. Tu inscripción ha sido completada y ya puedes 
            acceder a tu panel personal para comenzar tu proceso.
          </p>
          <Link
            href="/dashboard"
            className="btn-primary inline-flex items-center gap-2"
          >
            Ir a mi panel
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
