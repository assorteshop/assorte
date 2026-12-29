import { Footer } from "@/components/home/Footer";
import { Header } from "@/components/home/Header";

// `top`: a thin advertising strip above the header.
export function SiteShell({ children, top }: { children: React.ReactNode; top?: React.ReactNode }) {
  return (
    <>
      {top}
      <Header />
      <main>{children}</main>
      <Footer />
    </>
  );
}
