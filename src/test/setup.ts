import "@testing-library/jest-dom/vitest";

process.env["TURNSTILE_SKIP"] = "1";
process.env["SCOUT_PIN_PEPPER"] = "test-pepper";
process.env["NODE_ENV"] = "test";

if (typeof window !== "undefined") {
  Object.defineProperty(window, "scrollTo", {
    writable: true,
    value: () => {},
  });

  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => {},
    }),
  });
}
