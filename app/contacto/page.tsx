import { Header } from "@/components/ui/header";
import { Footer } from "@/components/ui/footer";
import { ContactContent } from "@/components/contact-content";

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <ContactContent />
      </main>
      <Footer />
    </div>
  );
}
