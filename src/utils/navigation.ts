export function scrollToPrices() {
  window.setTimeout(() => {
    document.getElementById("precios")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, 60);
}
