import { sanitizeConsoleError, sanitizeStep } from "../core/sanitizer.js";
import type { ConsoleErrorEntry, UserStep } from "../types/bugReport.js";

declare global {
  interface Window {
    __bugsnapQaInjected?: boolean;
  }
}

function isSensitiveElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)) {
    return false;
  }
  const type = target.getAttribute("type")?.toLowerCase();
  const autocomplete = target.getAttribute("autocomplete")?.toLowerCase() ?? "";
  return (
    type === "password" ||
    type === "hidden" ||
    autocomplete.includes("password") ||
    autocomplete.startsWith("cc-")
  );
}

function buildSelector(target: EventTarget | null): string | undefined {
  if (!(target instanceof Element)) return undefined;
  if (target.id) return `#${target.id}`;
  const testId = target.getAttribute("data-testid");
  if (testId) return `[data-testid="${testId}"]`;
  const tag = target.tagName.toLowerCase();
  const className =
    typeof target.className === "string" && target.className.trim()
      ? `.${target.className.trim().split(/\s+/).slice(0, 2).join(".")}`
      : "";
  return `${tag}${className}`;
}

if (!window.__bugsnapQaInjected) {
  window.__bugsnapQaInjected = true;

  document.addEventListener(
    "click",
    (event) => {
      const target = event.target instanceof HTMLElement ? event.target : null;
      const sensitive = isSensitiveElement(event.target);
      const step: UserStep = sanitizeStep({
        timestamp: new Date().toISOString(),
        type: "click",
        selector: buildSelector(event.target),
        label: sensitive ? "[REDACTED_INPUT]" : target?.innerText?.trim().slice(0, 40) || undefined,
        url: window.location.href
      });
      void chrome.runtime.sendMessage({ type: "RECORD_STEP", payload: step });
    },
    true
  );

  window.addEventListener("error", (event) => {
    const entry: ConsoleErrorEntry = sanitizeConsoleError({
      timestamp: new Date().toISOString(),
      message: event.message || "Uncaught error",
      source: event.filename
    });
    void chrome.runtime.sendMessage({ type: "RECORD_CONSOLE_ERROR", payload: entry });
  });
}
