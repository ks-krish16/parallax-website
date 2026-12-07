import express from "express";

const router = express.Router();
const requests = new Map();
const windowMs = 10 * 60 * 1000;
const limits = { name: 100, email: 254, organisation: 160, message: 1800 };

function rateLimit(req, res, next) {
  const now = Date.now();
  for (const [key, record] of requests) {
    if (record.until <= now) requests.delete(key);
  }
  const key = req.socket.remoteAddress;
  const record = requests.get(key) ?? { count: 0, until: now + windowMs };
  requests.set(key, record);
  if (++record.count > 8) {
    res.set("Retry-After", String(Math.ceil((record.until - now) / 1000)));
    return res
      .status(429)
      .json({
        error: "Too many inquiries. Please try again in a few minutes.",
      });
  }
  next();
}

function clean(value, multiline) {
  if (typeof value !== "string") return "";
  const text = value
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/g, "");
  return (multiline ? text : text.replace(/\s+/g, " ")).trim();
}

// Prepare plain text only. The visitor chooses a public inbox and sends locally.
router.post("/", rateLimit, express.json({ limit: "16kb" }), (req, res) => {
  res.set("Cache-Control", "no-store");
  const raw = req.body;
  if (!raw || typeof raw !== "object" || Array.isArray(raw) || raw.website)
    return res.status(400).json({ error: "Unable to prepare this inquiry." });
  const fields = {};
  for (const [key, max] of Object.entries(limits)) {
    fields[key] = clean(raw[key], key === "message");
    if ((key !== "organisation" && !fields[key]) || fields[key].length > max)
      return res
        .status(422)
        .json({ error: "Please check the " + key + " field." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email))
    return res
      .status(422)
      .json({ error: "Please enter a valid email address." });
  const { name, email, organisation, message } = fields;
  const signature = [name, organisation, email].filter(Boolean).join("\n");
  res.json({ subject: "Parallax inquiry", body: message + "\n\n" + signature });
});
router.use((error, req, res, next) => {
  if (error.type === "entity.too.large" || error.type === "entity.parse.failed")
    return res
      .status(error.status)
      .json({ error: "The submitted form could not be read." });
  next(error);
});
export default router;
