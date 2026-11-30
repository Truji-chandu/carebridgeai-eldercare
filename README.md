# CareBridgeAI — Voice-First Indian Eldercare Companion

CareBridgeAI is an accessible, voice-first Indian eldercare web application featuring automated keypad phone medication reminders, regional language voice companionship (Telugu, Hindi, Tamil, Kannada, Marathi, Bengali, and Indian English), a family health dashboard, Indian meal habit guidance, and a digital prescription vault.

**Zero Secret Keys Needed:** CareBridgeAI boots immediately and runs every interactive feature using the browser's built-in Web Speech API (`speechSynthesis` and `SpeechRecognition`) with no `.env` file or API keys required.

## One-Command Docker Deployment

Run the entire production application on port `3000` with a single command — no `.env` file or API keys needed:

```bash
docker-compose up --build
```

Then open your browser to:

```text
http://localhost:3000
```

To stop the container:

```bash
docker-compose down
```

### Optional Cloud AI & Telephony Configuration

If you want to enable live cloud Gemini responses (instead of Offline Voice Demo Mode), copy `.env.example` to `.env` or pass environment variables before running Docker:

```bash
cp .env.example .env
# Edit .env with your optional keys, then run:
docker-compose up --build
```

Supported optional variables in `.env.example`:
- `GEMINI_API_KEY` — Enables live multi-turn Gemini conversations via `/api/companion-chat`
- `TWILIO_ACCOUNT_SID` — Placeholder for optional cloud keypad telephony integration
- `ELEVENLABS_API_KEY` — Placeholder for optional custom guardian voice cloning

## Local Development (Without Docker)

```bash
npm install
npm run dev
```

The development server listens on `http://localhost:3000`.

### Production Build Check

```bash
npm run build
npm run lint
```
