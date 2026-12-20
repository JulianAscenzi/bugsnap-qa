import {
  isValidRuntimeMessage,
  sanitizeConsoleError,
  sanitizeStep
} from "../core/sanitizer.js";

const MAX_ITEMS = 30;

chrome.runtime.onMessage.addListener((message: unknown, _sender, sendResponse) => {
  if (!isValidRuntimeMessage(message)) {
    return false;
  }

  if (message.type === "RECORD_STEP") {
    void appendToStorage("steps", sanitizeStep(message.payload));
    return false;
  }

  if (message.type === "RECORD_CONSOLE_ERROR") {
    void appendToStorage("consoleErrors", sanitizeConsoleError(message.payload));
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
