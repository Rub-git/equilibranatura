import { Header } from "@/components/ui/header";
import { Footer } from "@/components/ui/footer";
import { ProgramSelector } from "@/components/program-selector";

export default function SelectProgramPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-16">
        <ProgramSelector />
      </main>
      <Footer />
    </div>
  );
}
