// =====================
// Firebase REST CONFIG
// =====================

// Try to load local API key (not included in GitHub)
try {
  importScripts("popup.local.js");
} catch (e) {
  // Fallback if local key file does not exist
  const API_KEY = "";
}

// Firebase Auth REST endpoint for email/password sign-in
const SIGNIN_URL =
  `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${API_KEY}`;

// =====================
// Restore login state on open
// =====================
document.addEventListener("DOMContentLoaded", () => {
  const status = document.getElementById("status");

  chrome.storage.sync.get(["uid", "email"], (data) => {
    if (data.uid && data.email) {
      status.innerText = `Logged in as: ${data.email}`;
    } else {
      status.innerText = "Not logged in";
    }
  });
});

// =====================
// Login handler (REST)
// =====================
document.getElementById("loginBtn").addEventListener("click", async () => {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();
  const status = document.getElementById("status");

  if (!email || !password) {
    status.innerText = "Please enter email and password";
    return;
  }

  try {
    status.innerText = "Signing in...";

    const resp = await fetch(SIGNIN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        password,
        returnSecureToken: true
      })
    });

    const data = await resp.json();

    if (!resp.ok) {
      // Firebase REST errors are in data.error.message
      const msg = data.error?.message || "Unknown error";
      status.innerText = "Error: " + msg;
      return;
    }

    const uid = data.localId;   // Firebase UID
    const userEmail = data.email;

    // Save UID + email for content/background scripts
    chrome.storage.sync.set({ uid, email: userEmail }, () => {
      status.innerText = `Logged in as: ${userEmail}`;
    });
  } catch (err) {
    status.innerText = "Error: " + err.message;
  }
});

// =====================
// Logout handler
// =====================
document.getElementById("logoutBtn").addEventListener("click", () => {
  const status = document.getElementById("status");

  chrome.storage.sync.remove(["uid", "email"], () => {
    status.innerText = "Logged out";
  });
});