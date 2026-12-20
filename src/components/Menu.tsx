import { useEffect, useMemo, useRef, useState } from "react";
import { scrollToPrices } from "../utils/navigation";
import {
  ALL_ITEMS,
  VENUES,
  itemPriceLabel,
  priceLabel,
  type Venue,
  type VenueId,
} from "../data/menu";
import { useStore } from "../store";
import { SectionTitle, Ornament } from "./Brand";
import {
  ArrowRightIcon,
  BikeIcon,
  BullIcon,
  CakeIcon,
  CoffeeIcon,
  CrepeIcon,
  GlassIcon,
  SearchIcon,
  SparkleIcon,
  XIcon,
} from "./Icons";

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function categoryTabClasses(
  accent: Venue["accent"],
  isCountry: boolean,
  active: boolean,
): string {
  if (active) {
    if (isCountry || accent === "red") {
      return "border-[#ee242c] bg-[#e21d26] text-white shadow-md ring-2 ring-[#ee242c]/30";
    }
    if (accent === "pink") {
      return "border-pink-deep bg-pink-deep text-white shadow-md ring-2 ring-pink/30";
    }
    if (accent === "mint") {
      return "border-mint-deep bg-mint-deep text-white shadow-md ring-2 ring-mint/35";
    }
    if (accent === "amber") {
      return "border-[#d6a72e] bg-[#d6a72e] text-[#17130c] shadow-md ring-2 ring-[#d6a72e]/40";
    }
    if (accent === "wood") {
      return "border-wood-deep bg-wood-deep text-white shadow-md ring-2 ring-wood/35";
    }
    return "border-gold-deep bg-gold-deep text-white shadow-md ring-2 ring-gold/35";
  }

  if (isCountry || accent === "red") {
    return "border-cream/15 bg-[#121212] text-cream/70 hover:border-[#ee242c]/70 hover:bg-[#1b1b1b] hover:text-white";
  }
  if (accent === "pink") {
    return "border-pink/25 bg-cream-2 text-ink/70 hover:border-pink-deep/60 hover:bg-white hover:text-ink";
  }
  if (accent === "mint") {
    return "border-mint/30 bg-cream-2 text-ink/70 hover:border-mint-deep/60 hover:bg-white hover:text-ink";
  }
  if (accent === "amber") {
    return "border-[#d6a72e]/35 bg-[#fffdf7] text-ink/75 hover:border-[#d6a72e]/75 hover:bg-white hover:text-ink";
  }
  if (accent === "wood") {
    return "border-wood/30 bg-cream-2 text-ink/70 hover:border-wood-deep/60 hover:bg-white hover:text-ink";
  }
  return "border-gold/30 bg-cream-2 text-ink/70 hover:border-gold-deep/65 hover:bg-white hover:text-ink";
}

function Tag({
  children,
  accent,
}: {
  children: React.ReactNode;
  accent: "gold" | "pink" | "mint" | "amber" | "wood" | "red";
}) {
  const tone =
    accent === "pink"
      ? "bg-pink/20 text-pink-deep"
      : accent === "mint"
        ? "bg-mint/20 text-mint-deep"
        : accent === "amber"
          ? "bg-amber/20 text-amber-deep"
          : accent === "wood"
            ? "bg-wood/20 text-wood-deep"
            : accent === "red"
              ? "bg-[#ee242c]/20 text-[#ff555b]"
              : "bg-gold/20 text-gold-deep";
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 font-sans text-[11px] font-semibold uppercase tracking-[0.08em] ${tone}`}
    >
      {children}
    </span>
  );
}

export function Menu() {
  const { venue, setVenue } = useStore();
  const activeVenue = VENUES.find((entry) => entry.id === venue) ?? VENUES[0];
  const [activeCategoryId, setActiveCategoryId] = useState(
    VENUES.find((entry) => entry.id === venue)!.categories[0].id,
  );
  const [query, setQuery] = useState("");
  const pendingCategoryId = useRef<string | null>(null);

  useEffect(() => {
    const selected = VENUES.find((entry) => entry.id === venue);
    if (selected) {
      const pendingCategory = selected.categories.find(
        (category) => category.id === pendingCategoryId.current,
      );
      setActiveCategoryId(pendingCategory?.id ?? selected.categories[0].id);
      pendingCategoryId.current = null;
    }
  }, [venue]);

  useEffect(() => {
    const selectMenu = (event: Event) => {
      const detail = (event as CustomEvent<{ venueId?: VenueId; categoryId?: string }>).detail;
      if (!detail?.venueId) return;

      const selected = VENUES.find((entry) => entry.id === detail.venueId);
      if (!selected) return;

      const categoryId = selected.categories.find(
        (category) => category.id === detail.categoryId,
      )?.id ?? selected.categories[0].id;
      setQuery("");

      if (detail.venueId === venue) {
        pendingCategoryId.current = null;
        setActiveCategoryId(categoryId);
        window.setTimeout(scrollToPrices, 60);
        return;
      }

      pendingCategoryId.current = categoryId;
      setVenue(detail.venueId);
      window.setTimeout(scrollToPrices, 130);
    };

    window.addEventListener("rancho:select-menu", selectMenu);
    return () => window.removeEventListener("rancho:select-menu", selectMenu);
  }, [setVenue, venue]);

  const activeCategory =
    activeVenue.categories.find((category) => category.id === activeCategoryId) ??
    activeVenue.categories[0];

  const results = useMemo(() => {
    const term = normalize(query.trim());
    if (!term) return [];
    return ALL_ITEMS.filter((item) =>
      normalize(
        `${item.name} ${item.description ?? ""} ${item.categoryName} ${item.venueName}`,
      ).includes(term),
    );
  }, [query]);

  const accent = activeVenue.accent;
  const isCountry = activeVenue.id === "country";
  const searching = query.trim().length > 0;
  const nextVenue = VENUES[(VENUES.findIndex((entry) => entry.id === venue) + 1) % VENUES.length];

  const switchVenue = (id: VenueId) => {
    setVenue(id);
    setQuery("");
    scrollToPrices();
  };

  const switchCategory = (id: string) => {
    setActiveCategoryId(id);
    scrollToPrices();
  };

  return (
    <section
      id="carta"
      className={`relative scroll-mt-[96px] py-8 lg:scroll-mt-[112px] lg:py-28 ${isCountry ? "bg-[#080808] text-cream" : "bg-cream text-ink"}`}
    >
      <div className={`pointer-events-none absolute inset-0 overflow-hidden ${isCountry ? "opacity-70" : "opacity-60"}`}>
        <div className={`absolute -left-40 top-20 h-[500px] w-[500px] rounded-full ${isCountry ? "bg-[radial-gradient(circle,rgba(238,36,44,0.13),transparent_68%)]" : "bg-[radial-gradient(circle,rgba(201,169,110,0.18),transparent_68%)]"}`} />
        <div className={`absolute -right-52 top-[42%] h-[560px] w-[560px] rounded-full ${isCountry ? "bg-[radial-gradient(circle,rgba(238,36,44,0.08),transparent_68%)]" : "bg-[radial-gradient(circle,rgba(236,111,166,0.14),transparent_68%)]"}`} />
      </div>

      <div className="relative mx-auto max-w-[1360px] px-5 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="lg:hidden">
            <p className={`font-sans text-[10px] font-semibold uppercase tracking-[0.2em] ${isCountry ? "text-[#ff555b]" : "text-gold-deep"}`}>Nuestra carta</p>
            <h2 className={`mt-1 font-display text-[2rem] leading-tight ${isCountry ? "text-cream" : "text-ink"}`}>Las siete cartas</h2>
          </div>
          <div className="hidden lg:block"><SectionTitle
            kicker="Nuestra carta"
            tone={isCountry ? "light" : "dark"}
            title={
              <>
                Siete cartas.
                <br />
                <span className={`italic ${isCountry ? "text-[#ff555b]" : "text-gold-deep"}`}>Una sola casa.</span>
              </>
            }
            description="Café Rancho Sofía, La Crêpe, Repostería Bikery, Restaurante El Torazo, Cowbar, Country Wings y El Torazo Gourmet. Elige una carta."
          /></div>

          <div className="w-full shrink-0 lg:w-[360px]">
            <label className="relative block">
              <span className="sr-only">Buscar en la carta</span>
              <SearchIcon className={`pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 ${isCountry ? "text-cream/45" : "text-ink/40"}`} />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Busca alitas, pupusas, sopa, latte…"
                className={`h-[54px] w-full rounded-full border pl-11 pr-11 font-sans text-[16px] transition-colors focus:outline-none ${isCountry ? "border-cream/15 bg-[#141414] text-cream placeholder:text-cream/35 focus:border-[#ee242c]" : "border-ink/15 bg-cream-2 text-ink placeholder:text-ink/35 focus:border-gold-deep"}`}
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Limpiar búsqueda"
                  className={`absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full ${isCountry ? "bg-cream/10 text-cream/70 hover:bg-cream/15" : "bg-ink/5 text-ink/60 hover:bg-ink/10"}`}
                >
                  <XIcon className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </label>
            <p className={`mt-2.5 pl-2 font-sans text-[11px] ${isCountry ? "text-cream/50" : "text-ink/50"}`}>
              Precios en Lempiras · L.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:mt-10 lg:grid-cols-4 xl:grid-cols-7">
          {VENUES.map((entry) => {
            const active = entry.id === venue;
            const labels: Record<VenueId, string> = {
              cafe: "Café",
              crepe: "La Crêpe",
              bikery: "Bikery",
              torazo: "El Torazo",
              cowbar: "Cowbar",
              country: "Country",
              gourmet: "Gourmet",
            };
            const label = labels[entry.id];
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => switchVenue(entry.id)}
                aria-pressed={active}
                aria-label={entry.name}
                className={`flex min-h-[58px] items-center gap-2 rounded-2xl border px-2.5 py-2 text-left transition-all sm:min-h-[84px] sm:px-4 ${
                  active
                    ? entry.id === "crepe"
                      ? "border-pink-deep bg-pink-deep text-cream"
                      : entry.id === "bikery"
                        ? "border-mint-deep bg-mint-deep text-cream"
                        : entry.id === "torazo"
                          ? "border-amber-deep bg-amber-deep text-ink"
                          : entry.id === "cowbar"
                            ? "border-wood-deep bg-wood-deep text-cream"
                            : entry.id === "country"
                              ? "border-[#ee242c] bg-[#e21d26] text-white"
                              : entry.id === "gourmet"
                                ? "border-[#d6a72e] bg-[#d6a72e] text-[#17130c]"
                                : "border-ink bg-ink text-cream"
                    : isCountry
                      ? "border-cream/15 bg-[#141414] text-cream/90 hover:border-cream/35 hover:bg-[#1b1b1b]"
                      : "border-ink/12 bg-cream-2 text-ink hover:border-ink/35 hover:bg-white"
                }`}
              >
                <span
                  className={`grid h-8 w-8 shrink-0 sm:h-11 sm:w-11 place-items-center rounded-full border ${
                    active
                      ? entry.id === "torazo" || entry.id === "gourmet"
                        ? "border-ink/20 bg-ink/10 text-ink"
                        : "border-cream/25 bg-cream/10 text-cream"
                      : isCountry
                        ? "border-cream/15 bg-[#080808] text-cream/70"
                        : "border-ink/15 bg-cream text-ink/55"
                  }`}
                >
                  {entry.id === "cafe" ? (
                    <CoffeeIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                  ) : entry.id === "bikery" ? (
                    <BikeIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                  ) : entry.id === "torazo" ? (
                    <BullIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                  ) : entry.id === "cowbar" ? (
                    <GlassIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                  ) : entry.id === "country" ? (
                    <CakeIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                  ) : entry.id === "gourmet" ? (
                    <BullIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                  ) : (
                    <CrepeIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-[1.05rem] leading-tight sm:text-[1.4rem]">
                    {label}
                  </span>
                  <span
                    className={`mt-1 hidden sm:block font-sans text-[11px] ${
                      active
                        ? entry.id === "torazo" || entry.id === "gourmet"
                          ? "text-ink/60"
                          : "text-cream/70"
                        : isCountry
                          ? "text-cream/50"
                          : "text-ink/45"
                    }`}
                  >
                    {entry.tagline}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {(venue === "country" || venue === "gourmet") && !searching ? (
          <div className={`mt-6 flex items-center gap-3 rounded-[20px] border p-3 lg:hidden ${isCountry ? "border-[#ee242c]/30 bg-[#111]" : "border-[#d6a72e]/30 bg-[#14120e]"}`}>
            <img
              src={activeCategory.image}
              alt={activeCategory.imageAlt}
              className="h-[68px] w-[68px] shrink-0 rounded-full border border-white/10 bg-black object-cover"
            />
            <div className="min-w-0">
              <p className={`font-display text-[1.3rem] leading-tight ${isCountry ? "text-[#ff555b]" : "text-[#e9c45f]"}`}>{activeVenue.name}</p>
              <p className="mt-1 font-sans text-[12px] text-cream/60">{activeVenue.tagline}</p>
            </div>
          </div>
        ) : null}

        {searching ? (
          <div className="mt-12">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className={`eyebrow ${isCountry ? "text-[#ff555b]" : "text-gold-deep"}`}>Buscando en las siete cartas</p>
                <h3 className={`mt-2 text-[1.9rem] leading-tight ${isCountry ? "text-cream" : "text-ink"}`}>
                  “{query.trim()}” <span className={isCountry ? "text-cream/40" : "text-ink/35"}>· {results.length} resultados</span>
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setQuery("")}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 font-sans text-[9.5px] uppercase tracking-[0.16em] ${isCountry ? "border-cream/20 text-cream/70 hover:border-cream/50 hover:text-cream" : "border-ink/15 text-ink/60 hover:border-ink/40 hover:text-ink"}`}
              >
                <XIcon className="h-3.5 w-3.5" />
                Limpiar
              </button>
            </div>

            {results.length === 0 ? (
              <div className="mt-8 rounded-[22px] border border-ink/10 bg-cream-2 px-6 py-14 text-center">
                <CoffeeIcon className="mx-auto h-8 w-8 text-gold-deep" />
                <p className="mt-4 font-display text-2xl text-ink">
                  No encontramos “{query.trim()}”.
                </p>
                <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-ink/55">
                  Prueba con latte, crepa, brownie, sopa o el nombre de otro plato.
                </p>
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-cream transition-colors hover:bg-coal"
                >
                  Ver toda la carta
                </button>
              </div>
            ) : (
              <div className="mt-7 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {results.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col rounded-[18px] border border-ink/10 bg-cream-2 p-4 transition-colors hover:border-gold-deep/40 sm:p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-sans text-[12px] font-medium text-ink/45">
                        {item.categoryName}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 font-sans text-[11px] font-medium ${
                          item.venueId === "crepe"
                            ? "bg-pink/15 text-pink-deep"
                            : item.venueId === "bikery"
                              ? "bg-mint/15 text-mint-deep"
                              : item.venueId === "torazo"
                                ? "bg-amber/15 text-amber-deep"
                                : item.venueId === "cowbar"
                                  ? "bg-wood/15 text-wood-deep"
                                  : "bg-gold/20 text-gold-deep"
                        }`}
                      >
                        {item.venueName}
                      </span>
                    </div>
                    <h4 className="mt-2.5 text-[1.5rem] leading-tight text-ink">{item.name}</h4>
                    {item.description ? (
                      <p className="mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-ink/55">
                        {item.description}
                      </p>
                    ) : null}
                    <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-4">
                      <p className="font-sans text-[17px] font-semibold text-ink">
                        {itemPriceLabel(item)}
                      </p>
                      {item.variants ? (
                        <div className="flex flex-wrap gap-1.5">
                          {item.variants.map((variant) => (
                            <span
                              key={variant.label}
                              className="rounded-full border border-ink/15 px-3 py-1.5 font-sans text-[13px] font-medium text-ink/70"
                            >
                              {variant.label} · {priceLabel(variant.price)}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        ) : (
          <>
            <div className={`sticky top-[96px] z-30 -mx-5 mt-8 border-y backdrop-blur-md sm:-mx-6 lg:top-[112px] lg:-mx-10 ${isCountry ? "border-cream/10 bg-[#080808]/95" : "border-ink/10 bg-cream/95"}`}>
              <div className="no-scrollbar flex items-center gap-2 overflow-x-auto px-5 py-2.5 sm:px-6 lg:px-10">
                {activeVenue.categories.map((category) => {
                  const active = category.id === activeCategory.id;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => switchCategory(category.id)}
                      aria-pressed={active}
                      className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2.5 font-sans text-[13px] font-semibold tracking-[0.03em] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${categoryTabClasses(accent, isCountry, active)}`}
                    >
                      {category.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div key={`${activeVenue.id}-${activeCategory.id}`} className="mt-6 grid animate-fade-up gap-6 lg:mt-9 lg:grid-cols-[0.82fr_1.18fr] lg:gap-12">
              <aside className="hidden lg:block">
                <div className="lg:sticky lg:top-[124px]">
                  <div className="relative overflow-hidden rounded-[26px] bg-ink">
                    <img
                      src={activeCategory.image}
                      alt={activeCategory.imageAlt}
                      className="h-[140px] w-full object-cover sm:h-[200px] lg:h-[430px]"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
                    <span
                      className={`absolute left-5 top-5 rounded-full border px-3 py-1.5 font-sans text-[8.5px] font-medium uppercase tracking-[0.18em] backdrop-blur-md ${
                        accent === "pink"
                          ? "border-pink/40 bg-pink/15 text-pink-soft"
                          : accent === "mint"
                            ? "border-mint/40 bg-mint/15 text-mint-soft"
                            : accent === "amber"
                              ? "border-amber/40 bg-amber/15 text-amber-soft"
                              : accent === "wood"
                                ? "border-wood/40 bg-wood/15 text-wood-soft"
                                : accent === "red"
                                  ? "border-[#ee242c]/40 bg-[#ee242c]/15 text-[#ff7a7f]"
                                  : "border-gold/40 bg-gold/15 text-gold-light"
                      }`}
                    >
                      {activeCategory.kicker}
                    </span>
                    <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
                      <p className="font-sans text-[11px] uppercase tracking-[0.16em] text-cream/55">
                        {activeVenue.name}
                      </p>
                      <h3 className="mt-1 text-[1.45rem] leading-[0.98] text-cream lg:mt-2 lg:text-[2.1rem]">
                        {activeCategory.name}
                      </h3>
                      <p className="mt-2 hidden max-w-xs text-[14px] leading-relaxed text-cream/70 lg:block">
                        {activeCategory.blurb}
                      </p>
                    </div>
                  </div>

                  <div className={`mt-3 flex items-center gap-3 rounded-2xl border px-4 py-3.5 ${isCountry ? "border-cream/10 bg-[#121212]" : "border-ink/10 bg-cream-2"}`}>
                    <SparkleIcon
                      className={`h-4 w-4 shrink-0 ${
                        accent === "pink"
                          ? "text-pink-deep"
                          : accent === "mint"
                            ? "text-mint-deep"
                            : accent === "amber"
                              ? "text-amber-deep"
                              : accent === "wood"
                                ? "text-wood-deep"
                                : accent === "red"
                                  ? "text-[#ff555b]"
                                  : "text-gold-deep"
                      }`}
                    />
                    <p className={`font-sans text-[13px] leading-relaxed ${isCountry ? "text-cream/65" : "text-ink/60"}`}>
                      {activeCategory.items.length} opciones · pedí en barra o en tu mesa.
                    </p>
                  </div>
                </div>
              </aside>

              <div id="precios" className="order-1 scroll-mt-[168px] lg:order-2 lg:scroll-mt-[184px]">
                <div className={`flex flex-wrap items-end justify-between gap-4 border-b pb-3 ${isCountry ? "border-cream/15" : "border-ink/10"}`}>
                  <div>
                    <p className={`font-sans text-[12px] ${isCountry ? "text-cream/50" : "text-ink/45"}`}>{activeCategory.kicker}</p>
                    <h3 className={`mt-1 text-[1.85rem] leading-none lg:text-[2.4rem] ${isCountry ? "text-cream" : "text-ink"}`}>
                      {activeCategory.name}
                    </h3>
                  </div>
                  <p className={`pb-1 font-sans text-[12px] ${isCountry ? "text-cream/50" : "text-ink/45"}`}>Lempiras · L.</p>
                </div>

                <ul className={`mt-1 divide-y ${isCountry ? "divide-cream/10" : "divide-ink/10"}`}>
                  {activeCategory.items.map((item) => (
                    <li key={item.id} className="py-1">
                      <div className="group py-3.5">
                        <div className="flex items-start gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className={`font-display text-[1.5rem] leading-tight sm:text-[1.7rem] ${isCountry ? "text-cream" : "text-ink"}`}>
                                {item.name}
                              </h4>
                              {item.tag ? <Tag accent={accent}>{item.tag}</Tag> : null}
                            </div>
                            {item.description ? (
                              <p className={`mt-1.5 text-[14px] leading-relaxed ${isCountry ? "text-cream/60" : "text-ink/55"}`}>
                                {item.description}
                              </p>
                            ) : null}
                          </div>
                          <span className={`shrink-0 pt-1 font-sans text-[17px] font-semibold tabular-nums sm:text-[18px] ${isCountry ? "text-cream" : "text-ink"}`}>
                            {itemPriceLabel(item)}
                          </span>
                        </div>

                        {item.variants ? (
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            {item.variants.map((variant) => (
                              <span
                                key={variant.label}
                                className={`rounded-full border px-3.5 py-1.5 font-sans text-[13px] font-medium ${isCountry ? "border-cream/15 bg-[#151515] text-cream/80" : "border-ink/15 bg-cream-2 text-ink/80"}`}
                              >
                                {variant.label} · {priceLabel(variant.price)}
                              </span>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="mt-7 grid gap-3 sm:grid-cols-2">
                  {activeVenue.categories
                    .filter((category) => category.id !== activeCategory.id)
                    .slice(0, 2)
                    .map((category) => (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => switchCategory(category.id)}
                        className={`group flex items-center gap-3 rounded-2xl border p-2.5 text-left transition-colors ${isCountry ? "border-cream/12 bg-[#131313] hover:border-cream/30 hover:bg-[#1b1b1b]" : "border-ink/12 bg-cream-2 hover:border-ink/30 hover:bg-white"}`}
                      >
                        <img
                          src={category.image}
                          alt=""
                          className="h-14 w-14 shrink-0 rounded-xl object-cover"
                          loading="lazy"
                        />
                        <span className="min-w-0 flex-1">
                          <span className={`block font-sans text-[11px] ${isCountry ? "text-cream/40" : "text-ink/40"}`}>
                            Sigue explorando
                          </span>
                          <span className={`mt-0.5 block truncate font-display text-[1.2rem] ${isCountry ? "text-cream" : "text-ink"}`}>
                            {category.name}
                          </span>
                        </span>
                        <ArrowRightIcon className={`mr-1 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${isCountry ? "text-cream/35" : "text-ink/30"}`} />
                      </button>
                    ))}
                </div>

                <p className={`mt-5 flex items-center gap-2 font-sans text-[13px] ${isCountry ? "text-cream/50" : "text-ink/45"}`}>
                  <SparkleIcon className={`h-3 w-3 ${isCountry ? "text-[#ff555b]" : "text-gold-deep"}`} />
                  ¿Alergias o algún ajuste? Avísanos en barra y lo preparamos contigo.
                </p>
              </div>
            </div>

            <div className={`mt-14 flex flex-col items-center gap-4 border-t pt-9 text-center ${isCountry ? "border-cream/15" : "border-ink/10"}`}>
              <Ornament tone={isCountry ? "gold" : "dark"} />
              <p className={`font-display text-[1.5rem] italic ${isCountry ? "text-cream/65" : "text-ink/60"}`}>
                Hecho despacio, servido con cariño.
              </p>
              <button
                type="button"
                onClick={() => switchVenue(nextVenue.id)}
                className={`inline-flex items-center gap-2.5 rounded-full px-6 py-3.5 font-sans text-[10px] font-medium uppercase tracking-[0.16em] transition-colors ${
                  nextVenue.id === "country"
                    ? "bg-[#e21d26] text-white hover:bg-[#f12c35]"
                    : nextVenue.id === "gourmet"
                      ? "bg-[#d6a72e] text-[#17130c] hover:bg-[#e5bb4d]"
                      : nextVenue.id === "crepe"
                        ? "bg-pink-deep text-cream hover:bg-pink"
                        : nextVenue.id === "bikery"
                          ? "bg-mint-deep text-cream hover:bg-mint"
                          : nextVenue.id === "torazo"
                            ? "bg-amber-deep text-ink hover:bg-amber"
                            : nextVenue.id === "cowbar"
                              ? "bg-wood-deep text-cream hover:bg-wood"
                              : "bg-ink text-cream hover:bg-coal"
                }`}
              >
                <ArrowRightIcon className="h-4 w-4" />
                Ver la carta de {nextVenue.name}
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
