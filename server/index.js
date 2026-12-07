import express from "express";
import compression from "compression";
import contact from "./contact.js";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(__dirname, "..", "client", "dist");
const app = express();
const PORT = process.env.PORT || 3000;

app.use(compression());
app.disable("x-powered-by");
app.use("/api/contact",contact);

// 3D models are large and rarely change, so let browsers cache them.
app.use(
  "/models",
  express.static(path.join(dist, "models"), {
    maxAge: "7d",
    setHeaders: (res) => res.setHeader("Content-Type", "model/gltf-binary"),
  })
);

app.use(express.static(dist, { maxAge: "1h", index: false }));

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

// Single page app fallback so deep links such as /devices/baseball-eeg-cap work.
app.get("*", (_req, res) => res.sendFile(path.join(dist, "index.html")));

app.listen(PORT, () => console.log(`Parallax running on http://localhost:${PORT}`));
