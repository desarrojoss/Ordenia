import { Footer } from "@/components/footer";
import { Header } from "@/components/header";

export default function TiendaLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Header />
      <div className="flex-1">{children}</div>
      <Footer />
    </>
  );
}
