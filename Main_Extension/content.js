// -----------------------------------
// 0. Inject monaco-inject.js into page
// -----------------------------------
const injectScript = document.createElement("script");
injectScript.src = chrome.runtime.getURL("monaco-inject.js");
(document.head || document.documentElement).appendChild(injectScript);
injectScript.onload = () => injectScript.remove();

console.log("LeetSync: content script loaded");

// Wait so LeetCode UI initializes
setTimeout(() => {
  console.log("LeetSync: content script fully active");
  attachSubmitListener();
}, 1500);


// -----------------------------------
// 1. Request FULL code from injected script
// -----------------------------------
function getLeetCodeCode() {
  return new Promise((resolve) => {
    function handler(event) {
      if (event.data?.type === "LEETSYNC_CODE") {
        window.removeEventListener("message", handler);
        resolve(event.data.code);
      }
    }

    window.addEventListener("message", handler);
    window.postMessage({ type: "LEETSYNC_GET_CODE" }, "*");

    setTimeout(() => {
      window.removeEventListener("message", handler);
      resolve(null);
    }, 2000);
  });
}


// -----------------------------------
// 2. Get question title
// -----------------------------------
function getQuestionTitle() {
  const node =
    document.querySelector("div.text-title-large a") ||
    document.querySelector("a[href*='/problems/']");
  return node ? node.innerText.trim() : null;
}


// -----------------------------------
// 3. Send to background
// -----------------------------------
function safeSendToBG(payload) {
  chrome.runtime.sendMessage(
    { action: "SEND_TO_FIREBASE", payload },
    (resp) => console.log("LeetSync: bg ->", resp)
  );
}


// -----------------------------------
// 4. Read UID then send submission
// -----------------------------------
async function sendSubmissionWithUID() {
  chrome.runtime.sendMessage({ action: "GET_UID" }, async ({ uid }) => {
    if (!uid) {
      console.log("LeetSync: no user logged in — skipping submit sync");
      return;
    }

    const code = await getLeetCodeCode();
    const question = getQuestionTitle();
    const lang = "java";

    if (!code || !question) {
      console.warn("LeetSync: missing code or title — skipping");
      return;
    }

    console.log("LeetSync: sending submission to DB →", question);

    safeSendToBG({
      code,
      question,
      lang,
      userId: uid,
      ts: Date.now(),
    });
  });
}


// -----------------------------------
// 5. Detect Submit Button ONLY
// -----------------------------------
function attachSubmitListener() {
  // Reliable and simple selector
  const submitBtn = document.querySelector(
    'button[data-e2e-locator="console-submit-button"]'
  );

  if (!submitBtn) {
    console.log("LeetSync: submit button not found — retrying...");
    setTimeout(attachSubmitListener, 600);
    return;
  }

  // Avoid duplicate listeners
  if (submitBtn.dataset.leetsyncAttached === "1") return;
  submitBtn.dataset.leetsyncAttached = "1";

  console.log("LeetSync: Submit button hooked:", submitBtn);

  submitBtn.addEventListener("click", () => {
    console.log("LeetSync: SUBMIT CLICKED — capturing code...");
    setTimeout(() => sendSubmissionWithUID(), 1500); // wait for code to execute
  });
}