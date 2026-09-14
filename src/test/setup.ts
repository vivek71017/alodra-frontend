import "@testing-library/jest-dom/vitest";

// jsdom doesn't implement matchMedia; several libraries (and some of our own responsive
// checks) call it defensively. Stubbing it here once means individual tests don't each
// need to know about this jsdom gap.
if (typeof window !== "undefined" && !window.matchMedia) {
  window.matchMedia = (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
}
