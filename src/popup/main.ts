import { formatMarkdownReport, formatPlaywrightDraft } from "../core/formatter.js";
import type { BugReport } from "../types/bugReport.js";

const statusEl = document.getElementById("status") as HTMLParagraphElement;
const previewEl = document.getElementById("preview") as HTMLPreElement;
const copyMdBtn = document.getElementById("copy-md") as HTMLButtonElement;
const copyPwBtn = document.getElementById("copy-pw") as HTMLButtonElement;
const clearBtn = document.getElementById("clear") as HTMLButtonElement;

async function buildReport(): Promise<BugReport> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const session = await chrome.runtime.sendMessage({ type: "GET_SESSION_DATA" });

  return {
    environment: {
      url: tab?.url ?? "unknown",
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
    networkErrors: []
  };
}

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
