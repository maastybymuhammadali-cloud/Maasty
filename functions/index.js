// ═══════════════════════════════════════════════════════════
// FIREBASE CLOUD FUNCTION — Gemini API Proxy (Optional)
// Use this if you want server-side Gemini (needs Blaze plan)
// OR skip this and use OpenRouter from gemini-ai.js (free)
// ═══════════════════════════════════════════════════════════

const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const cors = require("cors")({ origin: true });

const geminiApiKey = defineSecret("GEMINI_API_KEY");

exports.geminiChat = onRequest(
  { secrets: [geminiApiKey], cors: true },
  async (req, res) => {
    return cors(req, res, async () => {
      if (req.method !== "POST") {
        return res.status(405).json({ error: "Method not allowed" });
      }

      try {
        const { message, history = [], systemPrompt } = req.body;

        if (!message) {
          return res.status(400).json({ error: "Message required" });
        }

        const genAI = new GoogleGenerativeAI(geminiApiKey.value());
        const model = genAI.getGenerativeModel({
          model: "gemini-2.5-flash",
          systemInstruction: systemPrompt || "You are a helpful assistant."
        });

        const chatHistory = history.map(msg => ({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }]
        }));

        const chat = model.startChat({ history: chatHistory });
        const result = await chat.sendMessage(message);

        return res.json({
          success: true,
          text: result.response.text()
        });

      } catch (error) {
        console.error("Gemini error:", error);
        return res.status(500).json({
          success: false,
          error: "AI service error"
        });
      }
    });
  }
);

exports.geminiWrite = onRequest(
  { secrets: [geminiApiKey], cors: true },
  async (req, res) => {
    return cors(req, res, async () => {
      if (req.method !== "POST") {
        return res.status(405).json({ error: "Method not allowed" });
      }

      try {
        const { topic, systemPrompt } = req.body;

        const genAI = new GoogleGenerativeAI(geminiApiKey.value());
        const model = genAI.getGenerativeModel({
          model: "gemini-2.5-flash",
          systemInstruction: systemPrompt || "You are a professional content writer."
        });

        const result = await model.generateContent(`Write about: ${topic}`);
        return res.json({ success: true, text: result.response.text() });

      } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
      }
    });
  }
);