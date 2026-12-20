import { formatMarkdownReport, formatPlaywrightDraft } from "../core/formatter.js";
import { redactUrl } from "../core/sanitizer.js";
import type { BugReport } from "../types/bugReport.js";

const statusEl = document.getElementById("status") as HTMLParagraphElement;
const previewEl = document.getElementById("preview") as HTMLPreElement;
const recordBtn = document.getElementById("record") as HTMLButtonElement;
const copyMdBtn = document.getElementById("copy-md") as HTMLButtonElement;
const copyPwBtn = document.getElementById("copy-pw") as HTMLButtonElement;
const clearBtn = document.getElementById("clear") as HTMLButtonElement;

async function buildReport(): Promise<BugReport> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const session = await chrome.runtime.sendMessage({ type: "GET_SESSION_DATA" });

  return {
    environment: {
      url: tab?.url ? redactUrl(tab.url) : "unknown",
      title: tab?.title ?? "unknown",
      userAgent: navigator.userAgent,
      viewport: {
        width: tab?.width ?? 0,
        height: tab?.height ?? 0
      },
      capturedAt: new Date().toISOString()
    },
    steps: session?.steps ?? [],
    consoleErrors: session?.consoleErrors ?? [],
    networkErrors: session?.networkErrors ?? []
  };
}

recordBtn.addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) {
    statusEl.textContent = "No active tab available.";
    return;
  }
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ["content.js"]
  });
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ["pageHook.js"],
    world: "MAIN"
  });
  statusEl.textContent = "Recording enabled for active tab (100% local).";
});

async function refreshPreview(): Promise<void> {
  const report = await buildReport();
  previewEl.textContent = formatMarkdownReport(report);
}

copyMdBtn.addEventListener("click", async () => {
  const report = await buildReport();
  const md = formatMarkdownReport(report);
  await navigator.clipboard.writeText(md);
  previewEl.textContent = md;
  statusEl.textContent = "Markdown report copied to clipboard.";
});

copyPwBtn.addEventListener("click", async () => {
  const report = await buildReport();
  const draft = formatPlaywrightDraft(report);
  await navigator.clipboard.writeText(draft);
  previewEl.textContent = draft;
  statusEl.textContent = "Playwright draft copied to clipboard.";
});

clearBtn.addEventListener("click", async () => {
  await chrome.runtime.sendMessage({ type: "CLEAR_SESSION_DATA" });
  await refreshPreview();
  statusEl.textContent = "Captured session cleared.";
});

void refreshPreview();
