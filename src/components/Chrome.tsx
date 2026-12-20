import { useStore } from "../store";
import { scrollToPrices } from "../utils/navigation";
import type { VenueId } from "../data/menu";
import { BikeIcon, BullIcon, CakeIcon, CheckIcon, CoffeeIcon, CrepeIcon, GlassIcon, SparkleIcon } from "./Icons";

const BAR: { id: VenueId; label: string; icon: typeof CoffeeIcon; active: string }[] = [
  { id: "cafe", label: "Café", icon: CoffeeIcon, active: "text-gold" },
  { id: "crepe", label: "Crêpe", icon: CrepeIcon, active: "text-pink" },
  { id: "bikery", label: "Bikery", icon: BikeIcon, active: "text-mint" },
  { id: "torazo", label: "Torazo", icon: BullIcon, active: "text-amber" },
  { id: "cowbar", label: "Cowbar", icon: GlassIcon, active: "text-wood" },
  { id: "country", label: "Country", icon: CakeIcon, active: "text-[#ff555b]" },
  { id: "gourmet", label: "Gourmet", icon: SparkleIcon, active: "text-[#e9c45f]" },
];

export function MobileBar() {
  const { venue, setVenue } = useStore();

  const go = (id: VenueId) => {
    setVenue(id);
    scrollToPrices();
  };

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-gold/20 bg-[#12100e] pb-[env(safe-area-inset-bottom)] xl:hidden"
      aria-label="Las cartas"
    >
      <div className="grid h-[64px] grid-cols-7">
        {BAR.map((item) => {
          const Icon = item.icon;
          const on = venue === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => go(item.id)}
              aria-current={on ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-1 transition-colors ${
                on ? item.active : "text-cream/75 hover:text-cream"
              }`}
            >
              <Icon className="h-[18px] w-[18px]" />
              <span className="px-0.5 text-center font-sans whitespace-nowrap text-[7px] font-semibold uppercase leading-tight tracking-[0.04em]">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function Toast() {
  const { toast } = useStore();
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-[78px] left-1/2 z-[95] w-[calc(100%-2rem)] max-w-[400px] -translate-x-1/2 animate-fade-up lg:bottom-8"
    >
      <div className="flex items-center gap-3 rounded-full border border-gold/30 bg-[#1c1813]/97 px-4 py-3 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl">
        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gold text-ink">
          <CheckIcon className="h-3.5 w-3.5" />
        </span>
        <p className="font-sans text-[12px] leading-snug text-cream/85">{toast}</p>
      </div>
    </div>
  );
}
