import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { createWriteStream } from "fs";
import { Readable } from "stream";

const client = new ElevenLabsClient();

async function main() {
  const args = process.argv.slice(2);
  const text = args[0] || "Olá! Este é um teste com ElevenLabs Text-to-Speech.";
  const voiceId = args[1] || "JBFqnCBsd6RMkjVDRZzb"; // George
  const modelId = args[2] || "eleven_v4";
  const outputFile = args[3] || "output.mp3";

  console.log(`🎙️  Gerando áudio...`);
  console.log(`Texto: "${text}"`);
  console.log(`Voz ID: ${voiceId}`);
  console.log(`Modelo: ${modelId}`);

  try {
    const audio = await client.textToSpeech.convert(voiceId, {
      text,
      modelId,
    });

    const fileStream = createWriteStream(outputFile);
    await new Promise((resolve, reject) => {
      Readable.fromWeb(audio)
        .pipe(fileStream)
        .on("finish", resolve)
        .on("error", reject);
    });

    console.log(`✅ Áudio salvo com sucesso em: ${outputFile}`);
  } catch (error) {
    console.error("❌ Erro ao converter texto em voz:", error.message || error);
    process.exit(1);
  }
}

if (process.argv[1] && process.argv[1].endsWith("cli.js")) {
  main();
}
