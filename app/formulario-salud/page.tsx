import { Header } from "@/components/ui/header";
import { Footer } from "@/components/ui/footer";
import { HealthFormComponent } from "@/components/health-form";

export default function HealthFormPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-16">
        <HealthFormComponent />
      </main>
      <Footer />
    </div>
  );
}
