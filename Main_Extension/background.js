// -----------------------
// BACKGROUND WORKER
// -----------------------

const FIREBASE_ENDPOINT = "https://savesubmission-276jideddq-uc.a.run.app";
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 1000;

// -----------------------
// RETURN UID TO CONTENT SCRIPT
// -----------------------
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "GET_UID") {
    chrome.storage.sync.get(["uid"], (data) => {
      sendResponse({ uid: data.uid || null });
    });
    return true; // keep message channel open
  }
});

// -----------------------
// HANDLE SUBMISSION SAVE
// -----------------------
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action !== "SEND_TO_FIREBASE") return;

  const payload = message.payload;
  console.log("LeetSync[BG]: Received", payload);

  sendWithRetries(payload, MAX_RETRIES)
    .then(result => sendResponse({ status: "ok", result }))
    .catch(err => {
      console.error("LeetSync[BG]: send failed", err);
      sendResponse({ status: "error", error: String(err) });
    });

  return true;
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

      if (!res.ok) throw new Error(await res.text());

      const json = await res.json();
      console.log("LeetSync[BG]: saved", json);
      return json;

    } catch (err) {
      lastErr = err;
      console.warn(`Attempt ${i + 1} failed`, err);
      await new Promise(r => setTimeout(r, RETRY_DELAY_MS));
    }
  }

  throw lastErr;
}