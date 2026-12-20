require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3001;

const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173,http://127.0.0.1:5173")
  .split(",").map((origin) => origin.trim()).filter(Boolean);
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("This website origin is not allowed by the API."));
  }
}));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => {
  res.json({ status: "Mailtrix AI backend is running" });
});

app.post("/api/draft", async (req, res) => {
  try {
    const { notes, tone } = req.body || {};

    if (typeof notes !== "string" || !notes.trim()) {
      return res.status(400).json({ error: "Please provide some email details." });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: "Gemini API key is missing from the backend environment." });
    }

    const { GoogleGenAI } = await import("@google/genai");
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const prompt = `You are Mailtrix AI, an intelligent email writing assistant.
Write a clear, professional email using these details:
${notes}

Tone: ${tone || "Professional"}

Include a clear subject line and email body. Use plain text only, without Markdown or decorative symbols. Start with Subject: followed by the subject. Use normal paragraphs with blank lines between them. Do not invent facts.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt
    });

    const cleanText = (response.text || "").trim();
    if (!cleanText) {
      throw new Error("Gemini returned an empty response. Please try again.");
    }

    return res.json({ text: cleanText });
  } catch (error) {
    console.error("Gemini draft error:", error);
    return res.status(500).json({
      error: error?.message || "Email generation failed. Check the backend terminal for details."
    });
  }
});

app.listen(PORT, () => {
  console.log(`Mailtrix AI backend running at http://localhost:${PORT}`);
});
