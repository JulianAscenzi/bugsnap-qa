import type { ConsoleErrorEntry, UserStep } from "../types/bugReport.js";

function buildSelector(target: EventTarget | null): string | undefined {
  if (!(target instanceof Element)) return undefined;
  if (target.id) return `#${target.id}`;
  const testId = target.getAttribute("data-testid");
  if (testId) return `[data-testid="${testId}"]`;
  const tag = target.tagName.toLowerCase();
  const className = typeof target.className === "string" && target.className.trim()
    ? `.${target.className.trim().split(/\s+/).slice(0, 2).join(".")}`
    : "";
  return `${tag}${className}`;
}

document.addEventListener("click", (event) => {
  const target = event.target instanceof HTMLElement ? event.target : null;
  const step: UserStep = {
    timestamp: new Date().toISOString(),
    type: "click",
    selector: buildSelector(event.target),
    label: target?.innerText?.trim().slice(0, 40) || undefined,
    url: window.location.href
  };
  void chrome.runtime.sendMessage({ type: "RECORD_STEP", payload: step });
}, true);

window.addEventListener("error", (event) => {
  const entry: ConsoleErrorEntry = {
    timestamp: new Date().toISOString(),
    message: event.message || "Uncaught error",
    source: event.filename
  };
  void chrome.runtime.sendMessage({ type: "RECORD_CONSOLE_ERROR", payload: entry });
});
