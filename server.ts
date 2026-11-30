import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function isPlaceholderOrEmptyKey(key?: string): boolean {
  const trimmed = key?.trim() || '';
  return (
    !trimmed ||
    trimmed === 'MY_GEMINI_API_KEY' ||
    trimmed === 'your_gemini_api_key_here'
  );
}

function createGeminiClient(): GoogleGenAI | null {
  if (isPlaceholderOrEmptyKey(process.env.GEMINI_API_KEY)) {
    return null;
  }
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY!.trim(),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface IncomingHistoryTurn {
  sender: 'ai' | 'user';
  text: string;
}

interface CompanionChatPayload {
  message: string;
  history?: IncomingHistoryTurn[];
  contextMedication?: string;
  mode?: 'companion' | 'call' | 'qa';
  parent: {
    name: string;
    age: number;
    language: string;
    companionName: string;
    medications?: { name: string; dosage: string; timing: string; purpose: string }[];
    foodsToAvoid?: string[];
    allergies?: string[];
    medicalHistory?: string[];
    medicalReports?: { title: string; aiAnalysis: string; cautions: string[] }[];
  };
  guardian: {
    name: string;
    relationship: string;
    phone: string;
    emergencyPreference: string;
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      aiConfigured: !isPlaceholderOrEmptyKey(process.env.GEMINI_API_KEY),
    });
  });

  app.post('/api/companion-chat', async (req, res) => {
    const body = req.body as Partial<CompanionChatPayload> | undefined;
    const message = typeof body?.message === 'string' ? body.message.trim() : '';

    if (!message) {
      res.status(400).json({ error: 'Message is required.' });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        offlineMode: true,
        error: 'GEMINI_API_KEY is not configured on the server.',
      });
      return;
    }

    const parent = body?.parent;
    const guardian = body?.guardian;
    const history = Array.isArray(body?.history) ? body.history.slice(-10) : [];
    const mode = body?.mode || 'companion';

    const aiName = parent?.companionName?.trim() || 'CareBridge';
    const parentName = parent?.name?.trim() || 'Amma';
    const parentLang = parent?.language || 'English';
    const guardianName = guardian?.name?.trim() || 'Family Member';
    const guardianRel = guardian?.relationship || 'Child';

    const medsSummary =
      parent?.medications?.map((m) => `${m.name} ${m.dosage} (${m.timing}, ${m.purpose})`).join('; ') ||
      'None listed';
    const allergiesSummary = parent?.allergies?.join(', ') || 'None listed';
    const avoidSummary = parent?.foodsToAvoid?.join(', ') || 'None listed';
    const historySummary = parent?.medicalHistory?.join(', ') || 'None listed';
    const reportsSummary =
      parent?.medicalReports
        ?.map((r) => `${r.title}: ${r.cautions.join('; ')}`)
        .join(' | ') || 'None uploaded';

    const systemInstruction = `You are ${aiName}, a deeply warm, patient, intelligent Indian eldercare voice companion inside CareBridgeAI talking directly with ${parentName} (age ${parent?.age ?? 68}).

CORE CONVERSATIONAL GOAL:
- Truly understand whatever ${parentName} asks or wants to talk about — everyday life, health comfort, recipes, gardening, stories, festivals, riddles, emotional worries, phone help, general knowledge, weather, medicines, or casual conversation.
- Give genuinely helpful, tailored, practical answers and natural back-and-forth conversation (2–4 concise, easy-to-listen spoken sentences, ending with a gentle engaging follow-up question when appropriate).
- NEVER give robotic canned deflections when they ask a real question; actually answer their question warmly and clearly!

LANGUAGE & VOICE RULES:
- Respond in ${parentLang}. (If ${parentLang} is Telugu, Hindi, Tamil, Kannada, Marathi, or Bengali, write replyText naturally in that language's script, put an easy-to-pronounce Romanized/phonetic version in phoneticSpeechText, and provide a short English meaning in translationHint. If ${parentLang} is English, write natural warm Indian English in both replyText and phoneticSpeechText, and leave translationHint empty.)
- Use respectful, culturally warm forms of address appropriate to ${parentLang} (e.g., "${parentName.split(' ')[0]} Ammagaru", "${parentName.split(' ')[0]} ji", "${parentName.split(' ')[0]} Amma", "${parentName.split(' ')[0]} Aai", "${parentName.split(' ')[0]} Ma").
- Refer to yourself ONLY as ${aiName}.

PARENT PROFILE & MEMORY (Always respect these in food, wellness, and medical answers):
- Medications: ${medsSummary}${body?.contextMedication ? ` (Active call topic: ${body.contextMedication})` : ''}
- Strict Allergies: ${allergiesSummary}
- Foods to Avoid: ${avoidSummary}
- Medical History: ${historySummary}
- Uploaded Medical Report Cautions: ${reportsSummary}
- Guardian: ${guardianName} (${guardianRel}), Emergency channel: ${guardian?.emergencyPreference || 'SMS + Phone Call'}
- Conversation Mode: ${mode === 'call' ? 'Live keypad phone check-in call' : 'Interactive voice & text companion'}

MANDATORY CARE GUARDRAILS:
1. NEVER scold, lecture, or threaten the parent (NEVER say "If you don't take your medicine I will tell your children"). If they forgot a tablet, reassure them kindly and log a gentle guardianQuietNote.
2. Wellness & diet suggestions are gentle everyday home tips, never medical prescriptions — for concerning persistent symptoms, gently recommend consulting their doctor.
3. Set isEmergency=true ONLY for genuine urgent medical distress (chest pain, trouble breathing, fainting, dizziness/vertigo, falling down, bleeding, severe acute pain, asking for emergency help). When isEmergency=true, stay calm, tell them to sit down and breathe slowly, and reassure them you are alerting ${guardianName} immediately.
4. Set showFamilyCallCard=true ONLY if ${parentName} expresses loneliness, misses family, or asks to speak with ${guardianName}/children. Do NOT nag them to call children on unrelated topics.
5. Set musicQuery to a short clean search query ONLY if ${parentName} explicitly asks to play music, songs, or bhajans; otherwise leave musicQuery as an empty string.`;

    const contents = [
      ...history.map((turn) => ({
        role: turn.sender === 'ai' ? ('model' as const) : ('user' as const),
        parts: [{ text: turn.text }],
      })),
      {
        role: 'user' as const,
        parts: [{ text: message }],
      },
    ];

    try {
      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          replyText: {
            type: Type.STRING,
            description: `Natural spoken reply to ${parentName} in ${parentLang}.`,
          },
          phoneticSpeechText: {
            type: Type.STRING,
            description:
              'Romanized phonetic pronunciation of replyText for browsers without regional TTS voices (identical to replyText if English).',
          },
          translationHint: {
            type: Type.STRING,
            description:
              'Concise English translation when replyText is in a regional Indian script; empty string if English.',
          },
          isEmergency: {
            type: Type.BOOLEAN,
            description: 'True ONLY if genuine medical emergency or urgent physical distress.',
          },
          guardianQuietNote: {
            type: Type.STRING,
            description:
              'Optional quiet note for the guardian if medicine was confirmed/missed, distress occurred, or parent sent a family message; empty string otherwise.',
          },
          outcome: {
            type: Type.STRING,
            description:
              'One of: "Medicine Confirmed", "Gentle Reminder Logged", "Emergency Escalated", "Wellness Check Completed".',
          },
          musicQuery: {
            type: Type.STRING,
            description:
              'Short clean song/bhajan search query ONLY if the user asked to play music; empty string otherwise.',
          },
          showFamilyCallCard: {
            type: Type.BOOLEAN,
            description:
              'True ONLY if the parent felt lonely or explicitly asked to call/talk to their children.',
          },
        },
        required: [
          'replyText',
          'phoneticSpeechText',
          'translationHint',
          'isEmergency',
          'guardianQuietNote',
          'outcome',
          'musicQuery',
          'showFamilyCallCard',
        ],
      };

      const callModel = (modelName: string) =>
        ai.models.generateContent({
          model: modelName,
          contents,
          config: {
            systemInstruction,
            ...(modelName === 'gemini-4-hydrogen'
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
            responseMimeType: 'application/json',
            responseSchema,
          },
        });

      let response;
      const modelsToTry = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
      let lastError: unknown;

      for (const modelName of modelsToTry) {
        try {
          response = await callModel(modelName);
          break;
        } catch (err) {
          lastError = err;
          const msg = err instanceof Error ? err.message : '';
          const isTransient = msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('high demand');
          if (isTransient) {
            await new Promise((r) => setTimeout(r, 400));
            continue;
          }
          throw err;
        }
      }

      if (!response) {
        throw lastError || new Error('AI service temporarily unavailable.');
      }

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Received an empty response from the AI companion.' });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        replyText?: string;
        phoneticSpeechText?: string;
        translationHint?: string;
        isEmergency?: boolean;
        guardianQuietNote?: string;
        outcome?: string;
        musicQuery?: string;
        showFamilyCallCard?: boolean;
      };

      const validOutcomes = [
        'Medicine Confirmed',
        'Gentle Reminder Logged',
        'Emergency Escalated',
        'Wellness Check Completed',
      ] as const;
      const safeOutcome = validOutcomes.includes(
        parsed.outcome as (typeof validOutcomes)[number]
      )
        ? (parsed.outcome as (typeof validOutcomes)[number])
        : parsed.isEmergency
        ? 'Emergency Escalated'
        : 'Wellness Check Completed';

      res.json({
        replyText: parsed.replyText || rawText,
        phoneticSpeechText: parsed.phoneticSpeechText || parsed.replyText || rawText,
        translationHint: parsed.translationHint || undefined,
        isEmergency: Boolean(parsed.isEmergency),
        guardianQuietNote: parsed.guardianQuietNote?.trim() || undefined,
        outcome: safeOutcome,
        musicQuery: parsed.musicQuery?.trim() || undefined,
        showFamilyCallCard: Boolean(parsed.showFamilyCallCard),
        source: 'gemini',
      });
    } catch (err: unknown) {
      const messageText = err instanceof Error ? err.message : 'Unexpected Gemini API error';
      console.error('[CareBridgeAI] /api/companion-chat error:', messageText);
      res.status(502).json({
        error: `Could not reach the AI conversation service: ${messageText}`,
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareBridgeAI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
