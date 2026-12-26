require("dotenv").config();

const express = require("express");
const cors = require("cors");
const session = require("express-session");
const { google } = require("googleapis");

const app = express();
const PORT = process.env.PORT || 3001;
const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
  .split(",").map((origin) => origin.trim()).filter(Boolean);

app.set("trust proxy", 1);
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("This website origin is not allowed by the API."));
  },
  credentials: true
}));
app.use(express.json({ limit: "1mb" }));
app.use(session({
  name: "mailtrix.sid",
  secret: process.env.SESSION_SECRET || "local-development-only-change-this-secret",
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 24 * 60 * 60 * 1000
  }
}));

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI || "http://localhost:3001/auth/google/callback"
);
const getAuthedClient = (req) => {
  if (!req.session.googleTokens) return null;
  const client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI || "http://localhost:3001/auth/google/callback"
  );
  client.setCredentials(req.session.googleTokens);
  client.on("tokens", (tokens) => {
    req.session.googleTokens = { ...req.session.googleTokens, ...tokens };
  });
  return client;
};

app.get("/auth/google", (req, res) => {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    return res.status(500).send("Google OAuth is not configured on the backend.");
  }
  const state = require("crypto").randomBytes(24).toString("hex");
  req.session.oauthState = state;
  const url = oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    state,
    scope: [
      "openid", "email", "profile",
      "https://www.googleapis.com/auth/gmail.readonly",
      "https://www.googleapis.com/auth/calendar.readonly",
      "https://www.googleapis.com/auth/calendar.events"
    ]
  });
  res.redirect(url);
});

app.get("/auth/google/callback", async (req, res) => {
  try {
    const { code, state, error } = req.query;
    if (error) return res.status(400).send("Google sign-in was cancelled.");
    if (!code || !state || state !== req.session.oauthState) {
      return res.status(400).send("Google authorization could not be verified. Please try again.");
    }
    delete req.session.oauthState;
    const { tokens } = await oauth2Client.getToken(code);
    req.session.googleTokens = tokens;
    req.session.save(() => res.redirect(process.env.FRONTEND_URL || "http://localhost:5173"));
  } catch (error) {
    console.error("Google OAuth error:", error.message);
    res.status(500).send("Google authentication failed. Check the backend logs.");
  }
});

app.get("/api/auth/status", async (req, res) => {
  const auth = getAuthedClient(req);
  if (!auth) return res.json({ connected: false, user: null });
  try {
    const oauth = google.oauth2({ version: "v2", auth });
    const result = await oauth.userinfo.get();
    const user = {
      name: result.data.name || result.data.given_name || result.data.email || "Google user",
      email: result.data.email || "",
      picture: result.data.picture || ""
    };
    return res.json({ connected: true, user });
  } catch (error) {
    console.error("Google profile fetch error:", error.message);
    return res.json({ connected: true, user: null });
  }
});
app.post("/api/auth/logout", (req, res) => {
  req.session.destroy((error) => {
    if (error) return res.status(500).json({ error: "Could not disconnect Google account." });
    res.clearCookie("mailtrix.sid", { httpOnly: true, sameSite: process.env.NODE_ENV === "production" ? "none" : "lax", secure: process.env.NODE_ENV === "production" });
    res.json({ success: true });
  });
});
app.get("/api/gmail/messages", async (req, res) => {
  const auth = getAuthedClient(req);
  if (!auth) return res.status(401).json({ error: "Connect your Google account first." });
  try {
    const gmail = google.gmail({ version: "v1", auth });
    const list = await gmail.users.messages.list({ userId: "me", maxResults: 20, q: "in:inbox" });
    const messages = await Promise.all((list.data.messages || []).map(async (item) => {
      const result = await gmail.users.messages.get({ userId: "me", id: item.id, format: "metadata", metadataHeaders: ["From", "Subject", "Date"] });
      const headers = result.data.payload?.headers || [];
      const get = (name) => headers.find(h => h.name.toLowerCase() === name.toLowerCase())?.value || "";
      return { id: item.id, from: get("From"), subject: get("Subject") || "(no subject)", date: get("Date"), snippet: result.data.snippet || "", unread: (result.data.labelIds || []).includes("UNREAD") };
    }));
    res.json({ messages });
  } catch (error) {
    console.error("Gmail fetch error:", error.message);
    res.status(500).json({ error: "Could not load Gmail messages." });
  }
});
app.get("/api/calendar/events", async (req, res) => {
  const auth = getAuthedClient(req);
  if (!auth) return res.status(401).json({ error: "Connect your Google account first." });
  try {
    const calendar = google.calendar({ version: "v3", auth });
    const result = await calendar.events.list({ calendarId: "primary", timeMin: new Date().toISOString(), maxResults: 20, singleEvents: true, orderBy: "startTime" });
    res.json({ events: result.data.items || [] });
  } catch (error) {
    console.error("Calendar fetch error:", error.message);
    res.status(500).json({ error: "Could not load Google Calendar events." });
  }
});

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
