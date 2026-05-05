import { UserStatus, PaymentStatus } from "@prisma/client";

const userStatusColors: Record<UserStatus, string> = {
  ACTIVE: "bg-green-100 text-green-800",
  PAUSED: "bg-yellow-100 text-yellow-800",
  INACTIVE: "bg-red-100 text-red-800",
};

const userStatusLabels: Record<UserStatus, string> = {
  ACTIVE: "Activo",
  PAUSED: "Pausado",
  INACTIVE: "Inactivo",
};

const paymentStatusColors: Record<PaymentStatus, string> = {
  COMPLETED: "bg-green-100 text-green-800",
  PENDING: "bg-yellow-100 text-yellow-800",
  FAILED: "bg-red-100 text-red-800",
  REFUNDED: "bg-gray-100 text-gray-800",
};

const paymentStatusLabels: Record<PaymentStatus, string> = {
  COMPLETED: "Completado",
  PENDING: "Pendiente",
  FAILED: "Fallido",
  REFUNDED: "Reembolsado",
};

export function UserStatusBadge({ status }: { status: UserStatus | null | undefined }) {
  if (!status) return null;
  
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${userStatusColors[status] || ''}`}>
      {userStatusLabels[status] || status}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus | null | undefined }) {
  if (!status) return null;
  
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${paymentStatusColors[status] || ''}`}>
      {paymentStatusLabels[status] || status}
    </span>
  );
}
