// LeetSync background worker
const FIREBASE_ENDPOINT = "https://savesubmission-276jideddq-uc.a.run.app" // <-- REPLACE this with your deployed function URL
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 1000;

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || message.action !== "SEND_TO_FIREBASE") {
    sendResponse && sendResponse({ status: "ignored" });
    return;
  }

  const payload = message.payload || {};
  console.log("LeetSync[BG]: Received", { question: payload.question });

  sendWithRetries(payload, MAX_RETRIES)
    .then(result => sendResponse && sendResponse({ status: "ok", result }))
    .catch(err => {
      console.error("LeetSync[BG]: send failed", err);
      sendResponse && sendResponse({ status: "error", error: String(err) });
    });

  return true; // keep port open
});

async function sendWithRetries(payload, retries) {
  let lastErr = null;
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(FIREBASE_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`HTTP ${res.status} ${text}`);
      }
      const json = await res.json().catch(() => ({}));
      console.log("LeetSync[BG]: saved", json);
      return json;
    } catch (err) {
      lastErr = err;
      console.warn(`LeetSync[BG]: attempt ${i+1} failed`, err);
      await new Promise(r => setTimeout(r, RETRY_DELAY_MS));
    }
  }
  throw lastErr;
}