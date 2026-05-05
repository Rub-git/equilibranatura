import { UserRole, UserStatus, ProgramType, ProgramPhase, PaymentStatus, PaymentPlanType, DigestiveStatus, ResourceType } from "@prisma/client";

export type { UserRole, UserStatus, ProgramType, ProgramPhase, PaymentStatus, PaymentPlanType, DigestiveStatus, ResourceType };

export interface UserWithDetails {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  programType: ProgramType | null;
  currentPhase: ProgramPhase | null;
  allowThreePayments: boolean;
  hasCompletedForm: boolean;
  hasPaid: boolean;
  createdAt: Date;
  healthForm?: HealthFormData | null;
  payments?: PaymentData[];
}

export interface HealthFormData {
  id: string;
  age: number;
  healthHistory: string;
  currentSymptoms: string;
  energyLevel: number;
  stressLevel: number;
  digestiveStatus: DigestiveStatus;
  expectations: string;
  previousTreatments: string;
  disclaimer: boolean;
  createdAt: Date;
}

export interface PaymentData {
  id: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  paymentPlanType: PaymentPlanType;
  installmentNumber: number;
  totalInstallments: number;
  dueDate: Date | null;
  paidAt: Date | null;
  createdAt: Date;
}

export interface ResourceData {
  id: string;
  title: string;
  description: string | null;
  type: ResourceType;
  phase: ProgramPhase;
  fileUrl: string;
  order: number;
}

export interface JournalEntryData {
  id: string;
  content: string;
  createdAt: Date;
}

export interface MessageData {
  id: string;
  content: string;
  isFromUser: boolean;
  isRead: boolean;
  createdAt: Date;
}

export const PROGRAM_PRICES: Record<ProgramType, number> = {
  GRUPAL: 197,
  INDIVIDUAL: 397,
  PREMIUM: 697,
};

export const PROGRAM_NAMES: Record<ProgramType, string> = {
  GRUPAL: "Grupal Acompañada",
  INDIVIDUAL: "Individual Base",
  PREMIUM: "Premium Personalizada",
};

export const PHASE_NAMES: Record<ProgramPhase, string> = {
  RESET: "RESET",
  NUTRIR: "NUTRIR",
  ACTIVAR: "ACTIVAR",
  SOSTENER: "SOSTENER",
};

export const PHASE_SUBTITLES: Record<ProgramPhase, string> = {
  RESET: "Preparar el terreno",
  NUTRIR: "Restaurar la función",
  ACTIVAR: "Estimular sin forzar",
  SOSTENER: "Estabilizar e integrar",
};

export const PHASE_ORDER: ProgramPhase[] = ["RESET", "NUTRIR", "ACTIVAR", "SOSTENER"];
