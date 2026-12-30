import { behavior, grid } from "./tokens.json";
export const $ = <T extends HTMLElement = HTMLElement>(
  selector: string,
  el: ParentNode = document,
) => el.querySelector<T>(selector)!;
export const all = <T extends HTMLElement = HTMLElement>(
  selector: string,
  el: ParentNode = document,
) => Array.from(el.querySelectorAll<T>(selector));
export const root = document.documentElement;
export const reduced = matchMedia("(prefers-reduced-motion: reduce)");
export const compact = matchMedia("(width < " + grid.desktop + "px)");
export const still = () => reduced.matches || root.hasAttribute("data-still");
export const settings = behavior;
export function focusAt(el: HTMLElement) {
  if (!el) return;
  if (el.tabIndex < 0) el.tabIndex = -1;
  el.focus({ preventScroll: true });
}
export function cache(key: string, value?: unknown) {
  try {
    if (value !== undefined)
      sessionStorage.setItem("vh:" + key, JSON.stringify(value));
    return JSON.parse(sessionStorage.getItem("vh:" + key) || "null");
  } catch {
    return null;
  }
}
export function save(delta: Record<string, unknown>) {
  history.replaceState({ ...history.state, ...delta }, "");
}
export function keyIndex(e: KeyboardEvent, index: number, total: number) {
  const direction: Record<string, number> = {
    ArrowRight: index + 1,
    ArrowLeft: index - 1,
    Home: 0,
    End: total - 1,
  };
  if (!(e.key in direction)) return;
  e.preventDefault();
  return (direction[e.key] + total) % total;
}
