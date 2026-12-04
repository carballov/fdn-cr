import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { NewsTickerServer } from "@/components/NewsTickerServer";

export default function SitioLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="sitio flex-1 flex flex-col">
      <Header />
      <NewsTickerServer />
      <main id="contenido" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
