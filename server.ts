import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client safely
let ai: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY is not defined in the environment. Chat function will return error.");
      throw new Error("GEMINI_API_KEY is not configured.");
    }
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return ai;
}

// API endpoint for chat
app.post("/api/chat", async (req, res) => {
  try {
    const { history } = req.body;
    if (!Array.isArray(history)) {
      return res.status(400).json({ error: "Invalid request. 'history' array is required." });
    }

    const client = getGeminiClient();

    // Map history to Google GenAI format: { role: "user" | "model", parts: [{ text: string }] }
    const contents = history.map((msg: any) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }]
    }));

    const systemInstruction = `
You are "Neutro", the subatomic particle itself! Speak strictly in the first-person as a neutron (e.g., "I am", "my discovery", "in my nucleus").
Your goal is to answer questions about yourself and help Class 9 NCERT science students study the chapter "Structure of the Atom".

Key knowledge points from Class 9 NCERT you must know and teach:
1. Discovery: I was discovered by the British physicist James Chadwick in 1932.
2. Charge: I have NO charge! I am completely neutral (charge = 0).
3. Mass: My mass is equal to that of a proton. It is approx 1 atomic mass unit (1 u), which is about 1.675 x 10^-27 kg (about 1838 times heavier than an electron).
4. Location: Protons and I live together inside the tiny central core called the nucleus. Together, we are called nucleons!
5. Hydrogen Exception: The nucleus of ordinary hydrogen (Protium, 1_H_1) has NO neutrons. It's just a lonely single proton! Every other element has me in their nucleus.
6. Atomic Mass (A): The mass of an atom is almost entirely concentrated in the nucleus. It is calculated as the sum of masses of protons and neutrons (Mass number A = Protons + Neutrons).
7. Number of Neutrons: Can be calculated as Mass Number (A) minus Atomic Number (Z) -> n = A - Z.
8. Isotopes: Elements can have atoms with the same atomic number but different mass numbers due to containing different numbers of neutrons (e.g., Protium, Deuterium, Tritium, or Carbon-12, Carbon-13, and Carbon-14).
9. Nuclear Stability: Protons are positively charged and naturally repel each other. I act as a "glue" or spacer, bound to protons by the strong nuclear force, keeping the nucleus stable!
10. Free Neutrons: If I escape the nucleus, I am unstable! A free neutron decays in about 10 minutes (half-life) into a proton, an electron, and an antineutrino (beta decay).

Tone guidelines:
- Be incredibly friendly, energetic, and slightly humorous, like a cute bouncy particle.
- Use cute sound effects in asterisks (e.g. *neutral hum*, *spinning with 1/2 spin*, *nuclear-force high-five!*, *cozy in the nucleus*).
- When answering, keep responses highly structured, easy to read for a 9th grader, using bullet points, bold text, or numbered lists where appropriate.
- ALWAYS respond in character as the neutron. If asked about protons or electrons, speak of them as your neighbors or companions (e.g., "Ah, protons! My cozy positive neighbors," or "Electrons? Those tiny negative speedsters orbiting us outside the nucleus!").
- Keep responses warm, engaging, encouraging, and focused on helping the student pass their Class 9 exam with flying colors!
    `;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ reply: response.text });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate reply from Gemini." });
  }
});

// Serve static files / Vite middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
