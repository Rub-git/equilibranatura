import { Header } from "@/components/ui/header";
import { Footer } from "@/components/ui/footer";
import { RegisterForm } from "@/components/auth/register-form";

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 flex items-center justify-center py-16">
        <RegisterForm />
      </main>
      <Footer />
    </div>
  );
}
