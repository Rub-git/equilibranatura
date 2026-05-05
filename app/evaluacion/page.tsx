import { Header } from "@/components/ui/header";
import { Footer } from "@/components/ui/footer";
import { EvaluationContent } from "@/components/evaluation-content";

export default function EvaluacionPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <EvaluationContent />
      </main>
      <Footer />
    </div>
  );
}
