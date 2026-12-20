import { useEffect, useRef, useState } from "react";
import { CONTACT } from "./data/menu";
import { StoreProvider } from "./store";
import { Header } from "./components/Header";
import { Hero, Ticker } from "./components/Hero";
import { Featured } from "./components/Featured";
import { Menu } from "./components/Menu";
import { QRSection } from "./components/QRSection";
import { Story, Visit } from "./components/Sections";
import { Faq } from "./components/Faq";
import { Footer } from "./components/Footer";
import { MobileBar, Toast } from "./components/Chrome";
import { DailyFishPromo } from "./components/DailyFishPromo";

function ExtraInformation() {
  const details = useRef<HTMLDetailsElement>(null);
  const [desktop, setDesktop] = useState(() => window.matchMedia("(min-width: 1024px)").matches);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const update = () => setDesktop(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (details.current) details.current.open = desktop;
  }, [desktop]);

  useEffect(() => {
    const reveal = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      if (!["nosotros", "preguntas"].includes(id)) return;
      if (details.current) details.current.open = true;
      window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    };
    window.addEventListener("rancho:reveal", reveal);
    return () => window.removeEventListener("rancho:reveal", reveal);
  }, []);

  return (
    <details ref={details} id="mas-informacion" className="bg-ink group">
      <summary className="mx-5 cursor-pointer list-none border-y border-gold/25 py-5 text-cream lg:hidden [&::-webkit-details-marker]:hidden">
        <span className="flex items-center justify-between gap-3 font-display text-[1.3rem]">
          Más información <span className="font-sans text-xl text-gold group-open:rotate-45">+</span>
        </span>
        <span className="mt-1 block font-sans text-[12px] text-cream/55">Historia de los siete menús y preguntas</span>
      </summary>
      <Story />
      <div id="preguntas"><Faq /></div>
    </details>
  );
}

function MobileVisit() {
  return (
    <section id="visitanos-movil" className="scroll-mt-[96px] bg-ink-2 px-5 py-7 text-cream lg:hidden">
      <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">Visítanos</p>
      <h2 className="mt-2 font-display text-[1.65rem]">Flores, Comayagua</h2>
      <p className="mt-1 text-[14px] text-cream/65">Café · La Crêpe · Bikery · El Torazo · Cowbar · Country Wings · Gourmet</p>
      <p className="mt-1 text-[14px] text-cream/65">Todos los días · 7:00 am – 7:00 pm</p>
      <p className="mt-1 text-[14px] text-cream/65">{CONTACT.phone}</p>
      <a href={CONTACT.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex rounded-full border border-gold/60 px-5 py-2.5 font-sans text-[12px] font-semibold text-gold">Cómo llegar ↗</a>
    </section>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <div className="min-h-screen bg-ink pb-[calc(64px+env(safe-area-inset-bottom))] xl:pb-0">
        <a
          href="#carta"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-gold focus:px-5 focus:py-3 focus:font-sans focus:text-sm focus:text-ink"
        >
          Saltar a las cartas
        </a>
        <Header />
        <main>
          <Hero />
          <div className="hidden lg:block"><Ticker /></div>
          <div className="hidden lg:block"><Featured /></div>
          <Menu />
          <MobileVisit />
          <div className="hidden lg:block"><Visit /></div>
          <ExtraInformation />
          <QRSection />
        </main>
        <Footer />
        <MobileBar />
        <Toast />
        <DailyFishPromo />
      </div>
    </StoreProvider>
  );
}
