import { Header } from "@/components/ui/header";
import { Footer } from "@/components/ui/footer";
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 flex items-center justify-center py-16">
        <LoginForm />
      </main>
      <Footer />
    </div>
  );
}
