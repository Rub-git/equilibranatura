import { Header } from "@/components/ui/header";
import { Footer } from "@/components/ui/footer";
import { FAQContent } from "@/components/faq-content";

export default function FAQPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <FAQContent />
      </main>
      <Footer />
    </div>
  );
}
