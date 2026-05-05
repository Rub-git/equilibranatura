import { Header } from "@/components/ui/header";
import { Footer } from "@/components/ui/footer";
import Link from "next/link";
import { XCircle, ArrowLeft } from "lucide-react";

export default function PaymentCancelledPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-16">
        <div className="section-container">
          <div className="max-w-lg mx-auto text-center">
            <div className="card py-12">
              <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-6">
                <XCircle className="w-10 h-10 text-red-500" />
              </div>
              <h1 className="text-3xl font-serif text-[#8B7355] mb-4">
                Pago cancelado
              </h1>
              <p className="text-[#5D5348]/80 mb-8">
                El proceso de pago fue cancelado. No te preocupes, puedes intentarlo 
                de nuevo cuando estés listo/a.
              </p>
              <Link
                href="/pago"
                className="btn-primary inline-flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Volver a intentar
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
