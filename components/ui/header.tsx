"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { motion } from "framer-motion";
import { Menu, X, User, LogOut, LayoutDashboard, Settings } from "lucide-react";
import { useState } from "react";

export function Header() {
  const { data: session } = useSession() || {};
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-[#FDF8F4]/90 backdrop-blur-sm border-b border-[#D4A574]/20">
      <div className="section-container">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex flex-col">
            <span className="text-xl font-semibold text-[#8B7355]">EquilibraNatura</span>
            <span className="text-[10px] text-[#8B7355]/60 -mt-1 tracking-wide">Sistema de Regulación Natural</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link href="/" className="text-[#5D5348] hover:text-[#C4785A] transition-colors">
              Inicio
            </Link>
            <Link href="/faq" className="text-[#5D5348] hover:text-[#C4785A] transition-colors">
              Preguntas Frecuentes
            </Link>
            <Link href="/contacto" className="text-[#5D5348] hover:text-[#C4785A] transition-colors">
              Contacto
            </Link>
            
            {session?.user ? (
              <div className="flex items-center space-x-4">
                <Link
                  href={session.user.role === 'ADMIN' ? '/admin' : '/dashboard'}
                  className="btn-primary flex items-center space-x-2"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>{session.user.role === 'ADMIN' ? 'Admin' : 'Mi Panel'}</span>
                </Link>
                <button
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="text-[#5D5348] hover:text-[#C4785A] transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link href="/login" className="text-[#5D5348] hover:text-[#C4785A] transition-colors">
                  Iniciar Sesión
                </Link>
                <Link href="/registro" className="btn-primary">
                  Comenzar
                </Link>
              </div>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:hidden py-4 space-y-4"
          >
            <Link href="/" className="block text-[#5D5348] hover:text-[#C4785A]" onClick={() => setMobileMenuOpen(false)}>
              Inicio
            </Link>
            <Link href="/faq" className="block text-[#5D5348] hover:text-[#C4785A]" onClick={() => setMobileMenuOpen(false)}>
              Preguntas Frecuentes
            </Link>
            <Link href="/contacto" className="block text-[#5D5348] hover:text-[#C4785A]" onClick={() => setMobileMenuOpen(false)}>
              Contacto
            </Link>
            {session?.user ? (
              <>
                <Link
                  href={session.user.role === 'ADMIN' ? '/admin' : '/dashboard'}
                  className="block btn-primary text-center"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {session.user.role === 'ADMIN' ? 'Panel Admin' : 'Mi Panel'}
                </Link>
                <button
                  onClick={() => { signOut({ callbackUrl: '/' }); setMobileMenuOpen(false); }}
                  className="block w-full text-left text-[#5D5348]"
                >
                  Cerrar Sesión
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="block text-[#5D5348]" onClick={() => setMobileMenuOpen(false)}>
                  Iniciar Sesión
                </Link>
                <Link href="/registro" className="block btn-primary text-center" onClick={() => setMobileMenuOpen(false)}>
                  Comenzar
                </Link>
              </>
            )}
          </motion.div>
        )}
      </div>
    </header>
  );
}
