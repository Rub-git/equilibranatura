'use client';

import { DashboardLayout } from '@/components/dashboard/layout';
import DayFlow from '@/components/dashboard/day-flow';

export default function MiDiaPage() {
  return (
    <DashboardLayout>
      <DayFlow />
    </DashboardLayout>
  );
}
