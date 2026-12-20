import { useEffect, useState } from "react";
import { useStore } from "../store";
import { scrollToPrices } from "../utils/navigation";
import type { VenueId } from "../data/menu";
import { Wordmark } from "./Brand";
import { SocialFollow } from "./SocialFollow";
import { MenuIcon, QrIcon, XIcon } from "./Icons";

const VENUES: { id: VenueId; label: string; color: string; bar: string }[] = [
  { id: "cafe", label: "Café", color: "text-gold/90 hover:text-gold", bar: "bg-gold/70" },
  { id: "crepe", label: "La Crêpe", color: "text-pink/90 hover:text-pink", bar: "bg-pink/70" },
  { id: "bikery", label: "Bikery", color: "text-mint/90 hover:text-mint", bar: "bg-mint/70" },
  { id: "torazo", label: "El Torazo", color: "text-amber/90 hover:text-amber", bar: "bg-amber/70" },
  { id: "cowbar", label: "Cowbar", color: "text-wood/90 hover:text-wood", bar: "bg-wood/70" },
  { id: "country", label: "Country Wings", color: "text-[#ff555b]/90 hover:text-[#ff555b]", bar: "bg-[#ee242c]/70" },
  { id: "gourmet", label: "Torazo Gourmet", color: "text-[#e9c45f]/90 hover:text-[#e9c45f]", bar: "bg-[#d9ad42]/70" },
];

const MORE_LINKS = [
  { label: "Nuestra historia", href: "nosotros" },
  { label: "Visítanos", href: "visitanos" },
  { label: "Código QR", href: "qr" },
];

export function Header() {
  const { setVenue } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  const goTo = (id: string) => {
    setMobileOpen(false);
    if (["nosotros", "preguntas"].includes(id) && window.innerWidth < 1024) {
      window.dispatchEvent(new CustomEvent("rancho:reveal", { detail: id }));
      return;
    }
    document.getElementById(id === "visitanos" && window.innerWidth < 1024 ? "visitanos-movil" : id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const goToVenue = (id: VenueId) => {
    setVenue(id);
    setMobileOpen(false);
    scrollToPrices();
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled
            ? "border-b border-gold/15 bg-[#12100e] shadow-[0_18px_40px_-30px_rgba(0,0,0,0.9)]"
            : "border-b border-transparent bg-gradient-to-b from-ink/85 via-ink/40 to-transparent"
        }`}
      >
        <div className="mx-auto flex h-[96px] max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-6 lg:h-[112px] lg:px-10">
          <Wordmark
            compact
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="shrink-0"
          />

          <nav className="hidden items-center gap-3 xl:flex 2xl:gap-5" aria-label="Los locales">
            {VENUES.map((venue) => (
              <button
                key={venue.id}
                type="button"
                onClick={() => goToVenue(venue.id)}
                className={`group relative py-2 font-sans text-[11px] font-medium uppercase tracking-[0.18em] transition-colors ${venue.color}`}
              >
                {venue.label}
                <span className={`absolute inset-x-0 bottom-0 h-px scale-x-0 transition-transform duration-300 group-hover:scale-x-100 ${venue.bar}`} />
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => goTo("qr")}
              aria-label="Ver el código QR de la carta"
              className="hidden h-10 w-10 items-center justify-center rounded-full border border-cream/15 text-cream/75 transition-colors hover:border-gold/60 hover:text-gold sm:flex"
            >
              <QrIcon className="h-[18px] w-[18px]" />
            </button>

            <button
              type="button"
              onClick={() => goTo("carta")}
              className="hidden items-center gap-2 rounded-full bg-gold px-5 py-2.5 font-sans text-[10.5px] font-semibold uppercase tracking-[0.16em] text-ink transition-all hover:bg-gold-light active:scale-[0.98] md:inline-flex"
            >
              Ver las cartas
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Abrir menú"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/15 text-cream/85 transition-colors hover:border-gold/60 hover:text-gold xl:hidden"
            >
              <MenuIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {mobileOpen ? (
        <div className="fixed inset-0 z-[70] flex flex-col bg-ink animate-overlay">
          <div className="flex h-[96px] items-center justify-between px-4 sm:px-6">
            <Wordmark compact />
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Cerrar menú"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/15 text-cream hover:border-gold/60 hover:text-gold"
            >
              <XIcon className="h-5 w-5" />
            </button>
          </div>
          <div className="flex flex-1 flex-col overflow-y-auto px-6 pb-10 pt-6 sm:px-10">
            <p className="eyebrow mb-6 text-gold/70">Los locales</p>
            <nav className="flex flex-col divide-y divide-cream/10" aria-label="Menú móvil">
              {[
                { id: "cafe" as const, label: "Café Rancho Sofía", tone: "text-gold" },
                { id: "crepe" as const, label: "La Crêpe", tone: "text-pink" },
                { id: "bikery" as const, label: "Repostería Bikery", tone: "text-mint" },
                { id: "torazo" as const, label: "Restaurante El Torazo", tone: "text-amber" },
                { id: "cowbar" as const, label: "Cowbar", tone: "text-wood" },
                { id: "country" as const, label: "Country Wings", tone: "text-[#ff555b]" },
                { id: "gourmet" as const, label: "El Torazo Gourmet", tone: "text-[#e9c45f]" },
              ].map((venue, index) => (
                <button
                  key={venue.id}
                  type="button"
                  onClick={() => goToVenue(venue.id)}
                  className={`flex items-center justify-between py-5 text-left font-display text-[1.9rem] italic transition-colors ${venue.tone}`}
                >
                  {venue.label}
                  <span className="font-sans text-[10px] tracking-[0.2em] text-cream/40">
                    0{index + 1}
                  </span>
                </button>
              ))}
            </nav>

            <p className="eyebrow mb-2 mt-8 text-gold/50">Más</p>
            <nav className="flex flex-col divide-y divide-cream/10">
              {MORE_LINKS.map((link) => (
                <button
                  key={link.href}
                  type="button"
                  onClick={() => goTo(link.href)}
                  className="py-4 text-left font-display text-[1.35rem] text-cream/80"
                >
                  {link.label}
                </button>
              ))}
            </nav>

            <div className="mt-auto pt-10">
              <p className="font-display text-lg italic text-cream/50">
                Siete cartas, una misma casa.
              </p>
              <p className="mt-3 font-sans text-[10px] uppercase tracking-[0.22em] text-gold/60">
                Flores · Comayagua, Honduras
              </p>
              <SocialFollow tone="light" className="mt-6" />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
