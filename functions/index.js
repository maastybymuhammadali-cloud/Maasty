// ═══════════════════════════════════════════════════════════
// FIREBASE CLOUD FUNCTION — Gemini API Proxy
// ═══════════════════════════════════════════════════════════

const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const cors = require("cors")({ origin: true });

// Gemini API key secret ke through (secure!)
const geminiApiKey = defineSecret("AQ.Ab8RN6L8UBAPG9aJyOe2_wq-0BrY6AALh72paQctKjyZ4c5z8Q");

// ═══════════════════════════════════════════════════════════
// CHAT FUNCTION
// ═══════════════════════════════════════════════════════════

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

        // Build conversation history
        const chatHistory = history.map(msg => ({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }]
        }));

        const chat = model.startChat({ history: chatHistory });
        const result = await chat.sendMessage(message);
        const responseText = result.response.text();

        return res.json({
          success: true,
          text: responseText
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

// ═══════════════════════════════════════════════════════════
// CONTENT WRITER FUNCTION
// ═══════════════════════════════════════════════════════════

exports.geminiWrite = onRequest(
  { secrets: [geminiApiKey], cors: true },
  async (req, res) => {
    return cors(req, res, async () => {
      if (req.method !== "POST") {
        return res.status(405).json({ error: "Method not allowed" });
      }

      try {
        const { topic, systemPrompt } = req.body;

        if (!topic) {
          return res.status(400).json({ error: "Topic required" });
        }

        const genAI = new GoogleGenerativeAI(geminiApiKey.value());
        const model = genAI.getGenerativeModel({
          model: "gemini-2.5-flash",
          systemInstruction: systemPrompt || "You are a professional content writer."
        });

        const result = await model.generateContent(`Write about: ${topic}`);
        const responseText = result.response.text();

        return res.json({
          success: true,
          text: responseText
        });

      } catch (error) {
        console.error("Content error:", error);
        return res.status(500).json({
          success: false,
          error: "Content generation error"
        });
      }
    });
  }
);