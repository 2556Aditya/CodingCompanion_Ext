const functions = require("firebase-functions/v2");
const admin = require("firebase-admin");

admin.initializeApp();
const db = admin.firestore();

exports.saveSubmission = functions.https.onRequest(async (req, res) => {
  // CORS headers
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.set("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(204).send("");
  }

  try {
    if (req.method !== "POST") {
      return res.status(405).json({ error: "POST only" });
    }

    const { code, question, lang, userId, ts } = req.body || {};
    if (!code || !question || !userId) {
      return res.status(400).json({ error: "Missing fields" });
    }

    const doc = {
      code,
      question,
      lang: lang || "unknown",
      userId,
      clientTs: ts || Date.now(),
      serverTs: admin.firestore.FieldValue.serverTimestamp()
    };

    const saved = await db.collection("submissions").add(doc);
    return res.json({ success: true, id: saved.id });
  } catch (err) {
    console.error("saveSubmission error:", err);
    return res.status(500).json({ error: String(err) });
  }
});