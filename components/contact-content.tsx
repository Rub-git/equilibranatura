"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Send, CheckCircle, AlertCircle } from "lucide-react";

export function ContactContent() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data?.error || "Error al enviar");
      }

      setStatus("success");
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (err: any) {
      setStatus("error");
      setErrorMsg(err?.message || "Error al enviar el mensaje");
    }
  };

  return (
    <>
      <section className="py-20 bg-gradient-to-br from-[#FDF8F4] to-[#F5EDE6]">
        <div className="section-container">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#8B9A7D]/10 text-[#6B7A5D] text-sm mb-6">
              <Mail className="w-4 h-4" />
              Contacto
            </span>
            <h1 className="text-4xl md:text-5xl font-serif text-[#8B7355] mb-6">
              Escríbenos
            </h1>
            <p className="text-[#5D5348]/80 text-lg">
              Si tienes alguna pregunta o comentario, estamos aquí para ayudarte.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="section-container">
          <div className="max-w-xl mx-auto">
            {status === "success" ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="card text-center py-12"
              >
                <CheckCircle className="w-16 h-16 text-[#8B9A7D] mx-auto mb-4" />
                <h2 className="text-2xl font-serif text-[#8B7355] mb-2">
                  ¡Mensaje enviado!
                </h2>
                <p className="text-[#5D5348]/70">
                  Gracias por escribirnos. Te responderemos pronto.
                </p>
              </motion.div>
            ) : (
              <motion.form
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                onSubmit={handleSubmit}
                className="card space-y-6"
              >
                <div>
                  <label className="block text-sm font-medium text-[#8B7355] mb-2">
                    Nombre
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="input-field"
                    placeholder="Tu nombre"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#8B7355] mb-2">
                    Correo electrónico
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="input-field"
                    placeholder="tu@email.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#8B7355] mb-2">
                    Asunto
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="input-field"
                    placeholder="Asunto de tu mensaje"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#8B7355] mb-2">
                    Mensaje
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="input-field resize-none"
                    placeholder="Escribe tu mensaje aquí..."
                  />
                </div>

                {status === "error" && (
                  <div className="flex items-center gap-2 text-red-600 text-sm">
                    <AlertCircle className="w-4 h-4" />
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {status === "loading" ? (
                    "Enviando..."
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Enviar mensaje
                    </>
                  )}
                </button>
              </motion.form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
