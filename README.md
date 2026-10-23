# ElevenLabs Text-to-Speech (TTS) Studio 🎙️✨

Estúdio interativo de síntese de voz e direção artística alimentado pela API oficial da **ElevenLabs** (com suporte aos modelos `eleven_v4` e `eleven_flash_v2_5`).

Inclui player com **Waveform no estilo WhatsApp**, analisador inteligente de roteiros para expressividade vocal e ferramentas para preservação de créditos.

![Player Waveform Preview](public/index.html)

---

## 🚀 Funcionalidades

- **🎙️ Estúdio Web Interativo**:
  - Interface escura e moderna para gerar áudio a partir de texto com visualização em tempo real.
  - Seleção dinâmica de vozes públicas e personalizadas direto da sua conta ElevenLabs.
  - Alternância entre modelos:
    - **Eleven v4**: Qualidade cinematográfica, ampla faixa emocional e suporte a tags de direção vocal.
    - **Eleven Flash v2.5**: Baixíssima latência e **50% de economia de créditos** (0,5 créditos/char).
  - Controle de **Estabilidade (Expressividade)**:
    - `0.35` (Muito Expressiva - ideal para capturar nuances emocionais).
    - `0.50` (Equilibrada).
    - `0.75` (Estável / Narrativa de audiolivro).

- **🎧 Player Waveform no Estilo WhatsApp**:
  - Renderização das ondas sonoras reais decodificadas com **Web Audio API**.
  - Botão circular de Play/Pause animado em verde clássico.
  - **Scrubbing Interativo**: clique ou arraste em qualquer barrinha do waveform para avançar/retroceder.
  - **Acelerador de Áudio**: alterne velocidade entre `1x`, `1.5x` e `2x` com um clique.
  - Botão de download rápido do `.mp3`.

- **✨ Otimizador de Texto para Direção de Cena**:
  - Transforma números e unidades para fala fluida (ex: `168 cm` ➔ `um metro e sessenta e oito`).
  - Suaviza períodos longos com respiros e pausas (`...`, `—`).
  - Inserção de tags expressivas suportadas pelo `eleven_v4` (`[warmly]`, `[thoughtful]`, `[whispers]`, `[smiles]`, `[excited]`, etc.).

- **🛡️ Economia e Gestão de Créditos**:
  - **Amostra Grátis (0 créditos)**: ouça a prévia oficial gravada de qualquer voz sem gastar sua cota.
  - **Testar Trecho Curto**: selecione uma frase ou teste apenas o início do roteiro gastando ~50 créditos em vez de 900.
  - **Cache de Sessão**: repetições do mesmo texto/voz são servidas da memória sem novas chamadas à API.
  - **Monitor de Saldo**: indicador em tempo real da cota restante da conta.

- **💻 Script CLI**:
  - Síntese rápida pelo terminal via comando `npm run cli`.

---

## 🛠️ Instalação e Configuração

### 1. Clonar o repositório
```bash
git clone https://github.com/mtcporto/elevenlabs-tts-studio.git
cd elevenlabs-tts-studio
```

### 2. Instalar dependências
```bash
npm install
```

### 3. Configurar Variáveis de Ambiente
Crie um arquivo `.env.local` na raiz:
```bash
cp .env.example .env.local
```
Preencha sua chave de API da ElevenLabs:
```env
ELEVENLABS_API_KEY=sua_chave_aqui
PORT=3000
```
*(Você também pode configurar automaticamente via CLI oficial da ElevenLabs: `npx -y @elevenlabs/cli@latest onboard init`)*.

---

## 🖥️ Como Executar

### Iniciar o Estúdio Web:
```bash
npm start
```
Acesse no navegador: **`http://localhost:3000`**

### Usar via Linha de Comando (CLI):
```bash
npm run cli -- "Olá! Este é um teste com ElevenLabs." "EXAVITQu4vr4xnSDxMaL" "eleven_v4" "output.mp3"
```

---

## 📄 Licença
MIT
