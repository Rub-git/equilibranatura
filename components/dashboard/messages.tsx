"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { MessageCircle, Send, User, AlertCircle } from "lucide-react";
import { Loading } from "@/components/ui/loading";
import { useSession } from "next-auth/react";

export function MessagesPage() {
  const { data: session } = useSession() || {};
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchMessages();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef?.current?.scrollIntoView?.({ behavior: 'smooth' });
  };

  const fetchMessages = async () => {
    try {
      const res = await fetch("/api/user/messages");
      if (res.ok) {
        const data = await res.json();
        setMessages(data ?? []);
      }
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage?.trim()) return;
    
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/user/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newMessage }),
      });

      if (!res.ok) {
        throw new Error("Error al enviar");
      }

      setNewMessage("");
      fetchMessages();
    } catch (err: any) {
      setError(err?.message || "Error al enviar el mensaje");
    }
    setSubmitting(false);
  };

  if (loading) {
    return <Loading message="Cargando mensajes..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-serif text-[#8B7355] mb-2">Mensajes</h1>
        <p className="text-[#5D5348]/70">
          Comunicate con el equipo de acompañamiento.
        </p>
      </div>

      <div className="card flex flex-col h-[500px]">
        {/* Messages List */}
        <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
          {messages?.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <MessageCircle className="w-12 h-12 text-[#D4A574]/50 mb-3" />
              <p className="text-[#5D5348]/70">Aún no hay mensajes.</p>
              <p className="text-sm text-[#5D5348]/50">Escribe tu primer mensaje para iniciar la conversación.</p>
            </div>
          ) : (
            messages.map((message, i) => (
              <motion.div
                key={message?.id || i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${message?.isFromUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] p-4 rounded-lg ${
                    message?.isFromUser
                      ? 'bg-[#C4785A] text-white'
                      : 'bg-[#F5EDE6] text-[#5D5348]'
                  }`}
                >
                  {!message?.isFromUser && (
                    <div className="flex items-center gap-2 mb-2">
                      <User className="w-4 h-4" />
                      <span className="text-sm font-medium">Equipo de apoyo</span>
                    </div>
                  )}
                  <p className="whitespace-pre-wrap">{message?.content || ''}</p>
                  <p className={`text-xs mt-2 ${
                    message?.isFromUser ? 'text-white/60' : 'text-[#5D5348]/50'
                  }`}>
                    {message?.createdAt ? new Date(message.createdAt).toLocaleString('es-MX', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit'
                    }) : ''}
                  </p>
                </div>
              </motion.div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        <form onSubmit={handleSubmit} className="flex gap-3 pt-4 border-t border-[#D4A574]/20">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Escribe tu mensaje..."
            className="input-field flex-1"
          />
          <button
            type="submit"
            disabled={submitting || !newMessage?.trim()}
            className="btn-primary px-6 disabled:opacity-50"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>

        {error && (
          <div className="flex items-center gap-2 text-red-600 text-sm mt-2">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
