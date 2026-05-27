import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// API: Health probe
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// API: Gemini Support auto-reply generator
app.post("/api/gemini/reply", async (req, res) => {
  const { customerMessage, context, customKey } = req.body;

  // Key precedence: 1. User specified custom key, 2. Root server env key
  const apiKey = customKey || process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    // If no key is set yet, act as a high-fidelity simulator for a friction-free hackathon demo
    const lowerMsg = (customerMessage || "").toLowerCase();
    let simulatedReply = "Hi there! Thanks for reaching out. A member of our team has been notified and will get back to you shortly. Let us know if you have any other details to add!";
    
    if (lowerMsg.includes("pricing") || lowerMsg.includes("cost") || lowerMsg.includes("price")) {
      simulatedReply = "Hello! We offer flexible plans. Our Starter starts at $29/mo, and our Professional tier is $79/mo which includes full AI-automation. Would you like us to schedule a brief callback to discuss which works best for you?";
    } else if (lowerMsg.includes("demo") || lowerMsg.includes("try") || lowerMsg.includes("test")) {
      simulatedReply = "Thanks for your interest in OmniReply AI! We'd love to set you up on our interactive sandboxed environment. What is the best email address or phone number to coordinate the onboarding?";
    } else if (lowerMsg.includes("support") || lowerMsg.includes("help") || lowerMsg.includes("issue")) {
      simulatedReply = "We apologize for the inconvenience! I have flagged this message with high priority. A support specialist is reviewing your historical notes and will reply on this channel in under 5 minutes.";
    } else if (lowerMsg.includes("hours") || lowerMsg.includes("open") || lowerMsg.includes("time")) {
      simulatedReply = "Our business hours are Monday through Friday, 9:00 AM to 6:00 PM EST. However, our OmniReply AI bot is online 24/7 to handle critical inquiries and capture your leads immediately!";
    }

    // Simulate real AI typing delay
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return res.json({
      text: simulatedReply,
      simulated: true,
      message: "Showing simulated auto-reply. To activate live server generation, populate the Gemini API key in settings or as an environment variable."
    });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `
You are an professional, friendly customer service agent at a small business.
Your goal is to construct a concise, high-conversion support or sales auto-reply response.

Business Context:
${context || "A modern business using OmniReply AI auto-response platform."}

Customer Message:
"${customerMessage}"

Construct a helpful reply keeping it polite, professional, and under 80 words. Never output markdown code blocks or wrapper text, just provide the raw response.
`.trim(),
    });

    return res.json({
      text: response.text || "I apologize, let me look into that for you immediately.",
      simulated: false
    });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return res.status(500).json({
      error: error?.message || "Internal GenAI error",
      text: "I'm having trouble process generating a response right now. Please test your API key configuration or try again.",
      simulated: true
    });
  }
});

// Configure Vite or Static delivery depending on environment
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development server with Vite HMR middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production serving of static compiled assets
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running securely on http://0.0.0.0:${PORT}`);
  });
}

setupServer();
