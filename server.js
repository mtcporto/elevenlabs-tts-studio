import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import express from "express";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { Readable } from "stream";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

const client = new ElevenLabsClient();

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Endpoint para listar vozes disponíveis
app.get("/api/voices", async (req, res) => {
  try {
    const response = await client.voices.getAll();
    const voices = (response.voices || []).map((v) => ({
      id: v.voiceId || v.voice_id,
      name: v.name,
      category: v.category,
      description: v.labels?.description || v.labels?.accent || "",
      previewUrl: v.previewUrl || v.preview_url || null,
    }));
    res.json({ voices });
  } catch (error) {
    console.error("Erro ao buscar vozes:", error);
    // Fallback com vozes populares padrão
    res.json({
      voices: [
        { id: "JBFqnCBsd6RMkjVDRZzb", name: "George", description: "Narrativo, britânico" },
        { id: "EXAVITQu4vr4xnSDxMaL", name: "Sarah", description: "Suave, expressiva" },
        { id: "onwK4e9ZLuTAKqWW03F9", name: "Daniel", description: "Profundo, autoritário" },
        { id: "XB0fDUnXU5powFXDhCwa", name: "Charlotte", description: "Conversacional, amigável" },
        { id: "pFZP5JQG7iQjIQuC4Bku", name: "Lily", description: "Jovem, animada" },
      ],
    });
  }
});

// Endpoint para consultar saldo e consumo de créditos
app.get("/api/subscription", async (req, res) => {
  try {
    const sub = await client.user.subscription.get();
    res.json({
      used: sub.characterCount,
      limit: sub.characterLimit,
      remaining: Math.max(0, sub.characterLimit - sub.characterCount),
      resetDate: sub.nextCharacterCountResetUnix ? new Date(sub.nextCharacterCountResetUnix * 1000).toLocaleDateString("pt-BR") : null
    });
  } catch (err) {
    console.error("Erro ao consultar saldo:", err);
    res.status(500).json({ error: "Não foi possível consultar os créditos." });
  }
});

// Endpoint para otimizar texto para síntese de voz (Direction / Audio Tags / Pacing)
app.post("/api/optimize-text", (req, res) => {
  const { text, style = "narrative" } = req.body;
  if (!text) return res.status(400).json({ error: "Texto vazio" });

  let optimized = text;

  // 1. Expansão de medidas e números comuns em português
  const dezenas = {
    50: "cinquenta", 51: "cinquenta e um", 52: "cinquenta e dois", 53: "cinquenta e três", 54: "cinquenta e quatro",
    55: "cinquenta e cinco", 56: "cinquenta e seis", 57: "cinquenta e sete", 58: "cinquenta e oito", 59: "cinquenta e nove",
    60: "sessenta", 61: "sessenta e um", 62: "sessenta e dois", 63: "sessenta e três", 64: "sessenta e quatro",
    65: "sessenta e cinco", 66: "sessenta e seis", 67: "sessenta e sete", 68: "sessenta e oito", 69: "sessenta e nove",
    70: "setenta", 71: "setenta e um", 72: "setenta e dois", 73: "setenta e três", 74: "setenta e quatro",
    75: "setenta e cinco", 76: "setenta e seis", 77: "setenta e sete", 78: "setenta e oito", 79: "setenta e nove",
    80: "oitenta", 81: "oitenta e um", 82: "oitenta e dois", 83: "oitenta e três", 84: "oitenta e quatro",
    85: "oitenta e cinco", 86: "oitenta e seis", 87: "oitenta e sete", 88: "oitenta e oito", 89: "oitenta e nove",
    90: "noventa"
  };

  optimized = optimized.replace(/\b(\d+)\s*cm\b/gi, (match, num) => {
    const val = parseInt(num, 10);
    if (val >= 100 && val < 200) {
      const resto = val - 100;
      const restoExtenso = dezenas[resto] || `${resto}`;
      return `um metro e ${restoExtenso}`;
    }
    return `${num} centímetros`;
  });
  optimized = optimized.replace(/\b(\d+)\s*kg\b/gi, "$1 quilos");
  optimized = optimized.replace(/\bR\$\s*(\d+)\b/gi, "$1 reais");
  optimized = optimized.replace(/\b(\d+)km\/h\b/gi, "$1 quilômetros por hora");

  // 2. Pontuação e ritmo de respiração
  // Suaviza frases longas com pausas sutis
  optimized = optimized.replace(/;\s*/g, " — ");

  // 3. Inserção de tags contextuais de acordo com o estilo
  if (style === "narrative") {
    // Insere direção inicial se não houver tag
    if (!optimized.trim().startsWith("[")) {
      optimized = "[warmly] " + optimized;
    }

    // Identifica nuances emocionais e adiciona tags
    optimized = optimized.replace(/(extrovertida e sempre um pouco inquieta)/gi, "$1 [smiles]");
    optimized = optimized.replace(/(insegurança tenta se esconder atrás de piadas)/gi, "[thoughtful] $1");
    optimized = optimized.replace(/(aprendendo a gostar\.)/gi, "[gentle] aprendendo a gostar.");
    
    // Adiciona pausas reflexivas antes de orações de contraste
    optimized = optimized.replace(/\s+(mas,\s+quando\s+sai)/gi, " ... mas quando sai");
  } else if (style === "intimate") {
    if (!optimized.trim().startsWith("[")) {
      optimized = "[whispers] " + optimized;
    }
  } else if (style === "dramatic") {
    if (!optimized.trim().startsWith("[")) {
      optimized = "[thoughtful] " + optimized;
    }
    optimized = optimized.replace(/\.\s+/g, " ...\n\n");
  }

  res.json({ optimized });
});

// Endpoint para sintetizar texto em fala (TTS)
app.post("/api/tts", async (req, res) => {
  const {
    text,
    voiceId = "JBFqnCBsd6RMkjVDRZzb",
    modelId = "eleven_v4",
    stability,
    similarityBoost,
  } = req.body;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: "O texto é obrigatório." });
  }

  try {
    console.log(`🎙️ [${new Date().toLocaleTimeString('pt-BR')}] Gerando áudio: ${text.length} chars | Voz: ${voiceId} | Modelo: ${modelId}`);
    const options = {
      text,
      modelId,
    };

    if (stability !== undefined || similarityBoost !== undefined) {
      options.voiceSettings = {
        stability: stability !== undefined ? parseFloat(stability) : 0.5,
        similarityBoost: similarityBoost !== undefined ? parseFloat(similarityBoost) : 0.75,
      };
    }

    const audio = await client.textToSpeech.convert(voiceId, options);

    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Content-Disposition", 'inline; filename="speech.mp3"');

    Readable.fromWeb(audio).pipe(res);
  } catch (error) {
    console.error("Erro no TTS:", error);
    res.status(500).json({
      error: error.message || "Falha ao gerar o áudio com ElevenLabs.",
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor ElevenLabs rodando em http://localhost:${PORT}`);
});
