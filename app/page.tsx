import { Header } from "@/components/ui/header";
import { Footer } from "@/components/ui/footer";
import { LandingContent } from "@/components/landing-content";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <LandingContent />
      </main>
      <Footer />
    </div>
  );
}
