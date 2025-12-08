const { onRequest } = require("firebase-functions/v2/https");
const admin = require("firebase-admin");
const crypto = require("crypto");

admin.initializeApp();
const db = admin.firestore();

function normalizeCode(str) {
  if (!str) return "";
  return str
    .replace(/\r\n/g, "\n")
    .replace(/\u00A0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function hashCode(code) {
  return crypto.createHash("sha256").update(code).digest("hex");
}

exports.saveSubmission = onRequest(async (req, res) => {
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.set("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(204).send("");

  try {
    if (req.method !== "POST") {
      return res.status(405).json({ error: "POST only" });
    }

    const { code, question, lang, userId, ts } = req.body || {};

    if (!code || !question || !userId) {
      return res.status(400).json({ error: "Missing fields" });
    }

    const normalized = normalizeCode(code);
    const codeHash = hashCode(normalized);

    // 🔍 DUPLICATE CHECK WITH HASH
    const snap = await db
      .collection("submissions")
      .where("userId", "==", userId)
      .where("question", "==", question)
      .where("codeHash", "==", codeHash)
      .limit(1)
      .get();

    if (!snap.empty) {
      return res.json({
        success: false,
        skipped: true,
        reason: "duplicate",
      });
    }

    // Save submission
    const saved = await db.collection("submissions").add({
      code,
      codeHash,
      question,
      lang: lang || "unknown",
      userId,
      clientTs: ts || Date.now(),
      serverTs: admin.firestore.FieldValue.serverTimestamp(),
    });

    return res.json({ success: true, skipped: false, id: saved.id });

  } catch (err) {
    console.error("saveSubmission error:", err);
    return res.status(500).json({ error: String(err) });
  }
});