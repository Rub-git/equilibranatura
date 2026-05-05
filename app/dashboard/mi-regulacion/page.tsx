"use client";

import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/dashboard/layout";
import { CheckInHistory } from "@/components/dashboard/checkin-history";
import { PhaseJourney } from "@/components/dashboard/phase-journey";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Leaf, History } from "lucide-react";
import { Loading } from "@/components/ui/loading";
import { CapacityLevel } from "@/lib/checkin-logic";

export default function MiRegulacionPage() {
  const [user, setUser] = useState<any>(null);
  const [todayCheckIn, setTodayCheckIn] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [userRes, checkInRes] = await Promise.all([
          fetch("/api/user"),
          fetch("/api/user/checkin")
        ]);
        
        if (userRes.ok) {
          const userData = await userRes.json();
          setUser(userData);
        }
        
        if (checkInRes.ok) {
          const checkInData = await checkInRes.json();
          setTodayCheckIn(checkInData.checkIn);
        }
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <Loading message="Cargando tu regulación..." />
      </DashboardLayout>
    );
  }

  const currentPhase = user?.currentPhase || 'RESET';
  const capacityLevel = (todayCheckIn?.capacityLevel || 'MEDIA') as CapacityLevel;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-serif text-[#8B7355]">Mi Regulación</h1>
          <p className="text-[#5D5348]/70 text-sm mt-1">
            Tu proceso de regulación a tu ritmo. Sin prisa, sin presión.
          </p>
        </div>

        <Tabs defaultValue="fases" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-[#F5EDE6]/50">
            <TabsTrigger 
              value="fases" 
              className="flex items-center gap-2 data-[state=active]:bg-white"
            >
              <Leaf className="w-4 h-4" />
              Fases del módulo
            </TabsTrigger>
            <TabsTrigger 
              value="historial" 
              className="flex items-center gap-2 data-[state=active]:bg-white"
            >
              <History className="w-4 h-4" />
              Mi historial
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="fases" className="mt-6">
            <PhaseJourney 
              currentPhase={currentPhase} 
              capacityLevel={capacityLevel}
              compact={false}
            />
          </TabsContent>
          
          <TabsContent value="historial" className="mt-6">
            <CheckInHistory />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
