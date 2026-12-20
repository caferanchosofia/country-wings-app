import type { VenueId } from "../data/menu";
import { useStore } from "../store";
import { BikeryLogo, CountryWingsLogo, CowbarLogo, LaCrepeLogo, RanchoSofiaLogo, TorazoGourmetLogo, TorazoLogo } from "./Brand";
import { ArrowRightIcon, ClockIcon, MapPinIcon } from "./Icons";

const LOCALES: {
  id: VenueId;
  name: string;
  line: string;
  logo: typeof RanchoSofiaLogo;
  ring: string;
  nameClass: string;
}[] = [
  {
    id: "cafe",
    name: "Café Rancho Sofía",
    line: "Café, frappés y Vaca Lola",
    logo: RanchoSofiaLogo,
    ring: "border-gold/35 hover:border-gold",
    nameClass: "text-gold",
  },
  {
    id: "crepe",
    name: "La Crêpe",
    line: "Crepas dulces y saladas",
    logo: LaCrepeLogo,
    ring: "border-pink/35 hover:border-pink",
    nameClass: "text-pink",
  },
  {
    id: "bikery",
    name: "Repostería Bikery",
    line: "Postres y horneados de la casa",
    logo: BikeryLogo,
    ring: "border-mint/35 hover:border-mint",
    nameClass: "text-mint",
  },
  {
    id: "torazo",
    name: "Restaurante El Torazo",
    line: "Desayunos, sopas, parrilla y tacos",
    logo: TorazoLogo,
    ring: "border-amber/40 hover:border-amber",
    nameClass: "text-amber",
  },
  {
    id: "cowbar",
    name: "Cowbar",
    line: "Cocteles, tragos, cerveza y vinos",
    logo: CowbarLogo,
    ring: "border-wood/50 hover:border-wood",
    nameClass: "text-wood",
  },
  {
    id: "country",
    name: "Country Wings",
    line: "Alitas, combos y snacks",
    logo: CountryWingsLogo,
    ring: "border-[#ee242c]/45 hover:border-[#ee242c]",
    nameClass: "text-[#ff5459]",
  },
  {
    id: "gourmet",
    name: "El Torazo Gourmet",
    line: "Cortes, mariscos y pastas",
    logo: TorazoGourmetLogo,
    ring: "border-[#d9ad42]/45 hover:border-[#eac45f]",
    nameClass: "text-[#e9c45f]",
  },
];

export function Hero() {
  const { setVenue } = useStore();

  const goToVenue = (id: VenueId) => {
    setVenue(id);
    window.setTimeout(() => {
      document.getElementById("carta")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  return (
    <section
      id="inicio"
      className="relative isolate overflow-hidden bg-ink pb-6 pt-[110px] sm:pb-16 lg:min-h-[100svh] lg:pb-20 lg:pt-[148px]"
    >
      <img
        src="/rancho-sofia-portada.jpg"
        alt="Vista aérea de Rancho Sofía en Flores, Comayagua"
        className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        fetchPriority="high"
      />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-ink/80 via-ink/55 to-ink/90" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-ink/50 via-transparent to-ink/40" />

      <div className="relative mx-auto max-w-[1360px] px-5 sm:px-6 lg:px-10">
        <div className="max-w-3xl animate-fade-up">
          <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-gold/80">
            Flores · Comayagua
          </p>
          <h1 className="mt-3 text-[clamp(2.25rem,7.2vw,5.1rem)] leading-[0.94] tracking-[-0.03em] text-cream">
            <span className="block">Siete cartas.</span>
            <span className="gold-gradient-text mt-1 block italic">Una sola casa.</span>
          </h1>
          <p className="mt-3 max-w-[34rem] text-[1.02rem] font-light leading-relaxed text-cream/70 sm:text-[1.12rem]">
            Rancho Sofía reúne café, crepería, repostería, restaurante, bar y dos nuevas cartas: Country Wings y El Torazo Gourmet. Elige una y mira su menú.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2 sm:gap-3 lg:mt-10 lg:grid-cols-4 xl:grid-cols-7 lg:gap-3">
          {LOCALES.map((local) => {
            const Logo = local.logo;
            return (
              <button
                key={local.id}
                type="button"
                onClick={() => goToVenue(local.id)}
                className={`group flex items-center gap-2 rounded-[18px] border bg-ink/70 p-3 text-left shadow-[0_16px_40px_-24px_rgba(0,0,0,0.9)] backdrop-blur-md transition-all hover:bg-ink/85 sm:flex-col sm:items-start sm:p-5 ${local.ring}`}
              >
                <Logo size={72} className="!h-11 !w-11 sm:!h-[72px] sm:!w-[72px] shadow-[0_12px_24px_-12px_rgba(0,0,0,0.8)]" />
                <span className="min-w-0 flex-1">
                  <span className={`block font-display text-[1.08rem] leading-tight sm:mt-3 sm:text-[1.5rem] ${local.nameClass}`}>
                    {local.name}
                  </span>
                  <span className="mt-1 hidden text-[13px] sm:block leading-snug text-cream/60 sm:text-[14px]">
                    {local.line}
                  </span>
                  <span className="mt-2 inline-flex items-center gap-2 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-cream/80">
                    Ver carta
                    <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-cream/10 pt-5">
          <span className="flex items-center gap-2 font-sans text-[11px] uppercase tracking-[0.14em] text-cream/60">
            <ClockIcon className="h-3.5 w-3.5 text-gold/70" />
            Todos los días · 7:00 am – 7:00 pm
          </span>
          <span className="hidden h-3 w-px bg-cream/15 sm:block" />
          <button
            type="button"
            onClick={() =>
              document.getElementById(window.innerWidth < 1024 ? "visitanos-movil" : "visitanos")?.scrollIntoView({ behavior: "smooth" })
            }
            className="flex items-center gap-2 font-sans text-[11px] uppercase tracking-[0.14em] text-cream/60 transition-colors hover:text-gold"
          >
            <MapPinIcon className="h-3.5 w-3.5 text-gold/70" />
            Cómo llegar
          </button>
        </div>
      </div>
    </section>
  );
}

const TICKER_ITEMS = [
  "Café Rancho Sofía",
  "La Crêpe",
  "Repostería Bikery",
  "Restaurante El Torazo",
  "Cowbar",
  "Country Wings",
  "El Torazo Gourmet",
  "Siete cartas, una casa",
  "Flores · Comayagua",
];

export function Ticker() {
  return (
    <div className="relative overflow-hidden border-y border-gold/20 bg-[#0d0c0a] py-3.5">
      <div className="flex w-max animate-marquee items-center">
        {[0, 1].map((set) => (
          <div key={set} className="flex shrink-0 items-center" aria-hidden={set === 1}>
            {TICKER_ITEMS.map((item) => (
              <span key={`${set}-${item}`} className="flex items-center">
                <span className="whitespace-nowrap px-7 font-sans text-[9.5px] font-medium uppercase tracking-[0.28em] text-cream/60">
                  {item}
                </span>
                <span className="text-[8px] text-gold/70">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

