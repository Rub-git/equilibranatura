"use client";

import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

export function Loading({ message = "Cargando..." }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[300px] space-y-4">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
      >
        <Loader2 className="w-10 h-10 text-[#C4785A]" />
      </motion.div>
      <p className="text-[#8B7355]">{message}</p>
    </div>
  );
}
