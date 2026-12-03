import express from "express";
import QRCode from "qrcode";

const app = express();

// Message config lives in code — no database needed.
app.get("/api/message", (_req, res) => {
  res.json({ name: "Bhumi", line: "I love you" });
});

// Returns a QR code (data URL) for any url, e.g. /api/qr?url=https://site.com/surprise
app.get("/api/qr", async (req, res) => {
  try {
    const url = String(req.query.url || "");
    if (!/^https?:\/\//.test(url)) return res.status(400).json({ error: "bad url" });
    const dataUrl = await QRCode.toDataURL(url, {
      width: 360, margin: 2, color: { dark: "#a3225a", light: "#fff0f6" },
    });
    res.json({ dataUrl });
  } catch (e) {
    res.status(500).json({ error: "qr failed" });
  }
});

export default app;
