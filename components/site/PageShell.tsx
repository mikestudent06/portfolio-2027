import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";

export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="contenu" className="page">
        {children}
      </main>
      <Footer />
    </>
  );
}
