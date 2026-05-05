"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  FileText,
  BookOpen,
  MessageCircle,
  CreditCard,
  LogOut,
  Menu,
  X,
  User,
  Settings,
  ChevronRight,
  Activity,
  Sun
} from "lucide-react";
import { Loading } from "@/components/ui/loading";

const navItems = [
  { href: "/dashboard", label: "Inicio", icon: LayoutDashboard },
  { href: "/dashboard/mi-dia", label: "Mi Día", icon: Sun },
  { href: "/dashboard/mi-regulacion", label: "Mi Regulación", icon: Activity },
  { href: "/dashboard/recursos", label: "Recursos", icon: FileText },
  { href: "/dashboard/diario", label: "Mi Diario", icon: BookOpen },
  { href: "/dashboard/mensajes", label: "Mensajes", icon: MessageCircle },
  { href: "/dashboard/pagos", label: "Mis Pagos", icon: CreditCard },
];

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession() || {};
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentPath, setCurrentPath] = useState("");

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setCurrentPath(window.location.pathname);
    }
  }, []);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/login');
    }
  }, [status, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-[#FDF8F4] flex items-center justify-center">
        <Loading message="Cargando..." />
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#FDF8F4] flex">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 lg:transform-none ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-full flex flex-col">
          <div className="p-6 border-b border-[#D4A574]/20">
            <Link href="/" className="text-lg font-semibold text-[#8B7355]">
              EquilibraNatura
            </Link>
          </div>

          <nav className="flex-1 p-4 space-y-1">
            {navItems.map((item) => {
              const isActive = currentPath === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => { setSidebarOpen(false); setCurrentPath(item.href); }}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-[#C4785A] text-white'
                      : 'text-[#5D5348] hover:bg-[#F5EDE6]'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-[#D4A574]/20">
            <div className="flex items-center gap-3 px-4 py-2 mb-2">
              <div className="w-10 h-10 rounded-full bg-[#D4A574]/20 flex items-center justify-center">
                <User className="w-5 h-5 text-[#8B7355]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#8B7355] truncate">
                  {session?.user?.name || 'Usuario'}
                </p>
                <p className="text-xs text-[#5D5348]/60 truncate">
                  {session?.user?.email || ''}
                </p>
              </div>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-[#5D5348] hover:bg-red-50 hover:text-red-600 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Cerrar sesión
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile header */}
        <header className="lg:hidden sticky top-0 z-30 bg-white shadow-sm">
          <div className="flex items-center justify-between px-4 h-16">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 text-[#5D5348]"
            >
              <Menu className="w-6 h-6" />
            </button>
            <span className="font-semibold text-[#8B7355]">Mi Panel</span>
            <div className="w-10" />
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 lg:p-8">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
