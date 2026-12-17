require("dotenv").config();
const express = require("express");
const path = require("path");
const fs = require("fs");
const { GoogleGenAI } = require("@google/genai");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Cari lokasi folder yang mengandungi index.html secara automatik
const rootIndex = path.join(__dirname, "index.html");
const subIndex = path.join(__dirname, "java-quest", "index.html");

let staticFolder = __dirname;
if (fs.existsSync(rootIndex)) {
  staticFolder = __dirname;
} else if (fs.existsSync(subIndex)) {
  staticFolder = path.join(__dirname, "java-quest");
} else {
  console.error(
    "RALAT: index.html tidak dijumpai di:",
    __dirname,
    "atau",
    path.join(__dirname, "java-quest")
  );
}

// Hidangkan fail frontend (HTML, CSS, JS)
app.use(express.static(staticFolder));

app.get("/", (req, res) => {
  res.sendFile(path.join(staticFolder, "index.html"));
});

// Inisialisasi Google Gemini AI
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Endpoint API untuk Floating AI Assistant
app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || !message.trim()) {
      return res.status(400).json({ error: "Mesej tidak boleh kosong." });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: message,
      config: {
        systemInstruction:
          "Anda ialah tutor AI bernama JavaQuest AI untuk pelajar pengaturcaraan Java. Jawab dengan ringkas, jelas, mesra, dan sertakan contoh kod Java jika perlu. Balas dalam bahasa yang sama dengan pengguna (Bahasa Melayu atau Inggeris)."
      }
    });

    res.json({ reply: response.text });
  } catch (err) {
    console.error("Ralat Gemini API:", err);
    res.status(500).json({ error: "Gagal mendapatkan jawapan daripada AI." });
  }
});

// Endpoint AI kedua khusus untuk menyemak & mengesan ralat kod Java
app.post("/api/check-code", async (req, res) => {
  try {
    const { topic, code } = req.body;
    if (!code || !code.trim()) {
      return res.status(400).json({ error: "Sila masukkan kod Java dahulu." });
    }

    const prompt = `Topik latihan: ${topic || "Java Basics"}
Kod pelajar:
\`\`\`java
${code}
\`\`\`
Sila semak kod Java ini:
1. Nyatakan status: BETUL atau ADA RALAT.
2. Jika ada ralat sintaks atau logik (contoh: tertinggal ';', kurungan '{ }', salah huruf besar/kecil, atau tidak menepati topik), senaraikan dengan ringkas.
3. Berikan contoh kod yang sudah dibetulkan.
Jawab dengan ringkas dan mesra dalam Bahasa Melayu atau Inggeris ikut keperluan.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        systemInstruction:
          "Anda ialah AI penyemak kod Java (Java Code Reviewer) untuk pelajar. Fokus kepada ketepatan sintaks Java, kesilapan lazim, dan memberi pembetulan yang jelas serta ringkas."
      }
    });

    res.json({ result: response.text });
  } catch (err) {
    console.error("Ralat Code Checker AI:", err);
    res.status(500).json({ error: "Gagal menyemak kod dengan AI." });
  }
});

app.listen(PORT, () => {
  console.log(`Server JavaQuest berjalan di http://localhost:${PORT}`);
  console.log(`Folder frontend digunakan: ${staticFolder}`);
});