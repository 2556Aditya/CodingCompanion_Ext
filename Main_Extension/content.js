// -----------------------
// CONTENT SCRIPT
// -----------------------

console.log("LeetSync: content script loaded");

// Inject hook to gain access to Monaco API
const script = document.createElement("script");
script.src = chrome.runtime.getURL("monaco-hook.js");
document.documentElement.appendChild(script);
script.remove();

// Wait until page + hook ready
setTimeout(() => console.log("LeetSync: content script ready"), 800);

// -----------------------
// GET CODE (monaco hook + fallback)
// -----------------------
function getLeetCodeCode() {
  // 1) TRY USING HOOK FIRST
  try {
    if (typeof window.getFullCodeFromMonaco === "function") {
      const code = window.getFullCodeFromMonaco();
      if (code && code.trim().length > 0) {
        return code.trim();
      }
    }
  } catch (err) {
    console.warn("LeetSync: Monaco read error", err);
  }

  // 2) FALLBACK: READ DOM (reliable when hook fails)
  try {
    const viewLines = document.querySelector('.view-lines');
    if (viewLines) {
      let code = "";
      viewLines.querySelectorAll('.view-line').forEach(line => {
        code += line.innerText + "\n";
      });
      if (code.trim().length > 0) return code.trim();
    }

    // fallback #2 (rare): hidden textarea
    const textarea = document.querySelector('.monaco-editor textarea');
    if (textarea && textarea.value.trim().length > 0) {
      return textarea.value.trim();
    }

  } catch (err) {
    console.warn("LeetSync: Fallback DOM read error", err);
  }

  return null;
}

// -----------------------
// GET QUESTION TITLE
// -----------------------
function getQuestionTitle() {
  const titleEl =
    document.querySelector("div.text-title-large a") ||
    document.querySelector("a[href*='/problems/']");

  if (!titleEl) return "Unknown Question";
  return titleEl.innerText.trim();
}

// -----------------------
// SEND TO BACKGROUND
// -----------------------
function safeSendToBG(payload) {
  try {
    chrome.runtime.sendMessage(
      {
        action: "SEND_TO_FIREBASE",
        payload
      },
      (resp) => {
        console.log("LeetSync: bg response ->", resp);
      }
    );
  } catch (err) {
    console.error("LeetSync: sendMessage exception ->", err);
  }
}

function sendSubmission() {
  const code = getLeetCodeCode();
  const question = getQuestionTitle();
  const lang = "java";
  const userId = "defaultUser";

  if (!code || !question) {
    console.log("LeetSync: missing code or question - skip");
    return;
  }

  safeSendToBG({ code, question, lang, userId });
}

// -----------------------
// Submit button detection
// -----------------------
function isSubmitButton(node) {
  if (!node) return false;
  if (node.innerText?.trim() === "Submit") return true;
  if (node.getAttribute?.("aria-label") === "Submit") return true;
  if (node.dataset?.testid === "submit-button") return true;
  return node.parentElement ? isSubmitButton(node.parentElement) : false;
}

document.addEventListener("click", (e) => {
  if (isSubmitButton(e.target)) {
    console.log("LeetSync: submit clicked");
    setTimeout(sendSubmission, 1200);
  }
});