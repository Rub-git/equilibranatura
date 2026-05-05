import { Header } from "@/components/ui/header";
import { Footer } from "@/components/ui/footer";
import { PaymentSuccess } from "@/components/payment-success";
import { Suspense } from "react";

export default function PaymentSuccessPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-16">
        <Suspense fallback={<div className="text-center py-20">Cargando...</div>}>
          <PaymentSuccess />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
