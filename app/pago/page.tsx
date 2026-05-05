import { Header } from "@/components/ui/header";
import { Footer } from "@/components/ui/footer";
import { PaymentPage } from "@/components/payment-page";

export default function PaymentPageWrapper() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-16">
        <PaymentPage />
      </main>
      <Footer />
    </div>
  );
}
