import type { ConsoleErrorEntry, UserStep } from "../types/bugReport.js";

const MAX_ITEMS = 30;

type IncomingMessage =
  | { type: "RECORD_STEP"; payload: UserStep }
  | { type: "RECORD_CONSOLE_ERROR"; payload: ConsoleErrorEntry }
  | { type: "GET_SESSION_DATA" }
  | { type: "CLEAR_SESSION_DATA" };

chrome.runtime.onMessage.addListener((message: IncomingMessage, _sender, sendResponse) => {
  if (message.type === "RECORD_STEP") {
    void appendToStorage("steps", message.payload);
    return false;
  }

  if (message.type === "RECORD_CONSOLE_ERROR") {
    void appendToStorage("consoleErrors", message.payload);
    return false;
  }

  if (message.type === "GET_SESSION_DATA") {
    chrome.storage.local.get(["steps", "consoleErrors"], (data) => {
      sendResponse({
        steps: data.steps ?? [],
        consoleErrors: data.consoleErrors ?? []
      });
    });
    return true;
  }

  if (message.type === "CLEAR_SESSION_DATA") {
    chrome.storage.local.set({ steps: [], consoleErrors: [] }, () => {
      sendResponse({ ok: true });
    });
    return true;
  }

  return false;
});

async function appendToStorage<T>(key: string, item: T): Promise<void> {
  const result = await chrome.storage.local.get([key]);
  const current = Array.isArray(result[key]) ? (result[key] as T[]) : [];
  const next = [...current, item].slice(-MAX_ITEMS);
  await chrome.storage.local.set({ [key]: next });
}
