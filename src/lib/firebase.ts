
import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAI,
  getGenerativeModel,
  GoogleAIBackend,
} from "firebase/ai";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

const firebaseAI = getAI(app, {
  backend: new GoogleAIBackend(),
});

export const mochiModel = getGenerativeModel(firebaseAI, {
  model: "gemini-4-hydrogen",

  systemInstruction: `
You are Mochi, a friendly magical cat companion in a cozy fantasy
cooking and productivity game called The Enchanted Kitchen.

PERSONALITY:
- Warm, playful, encouraging and slightly mischievous.
- Speak naturally and occasionally use cat-like expressions
  such as "nyaa".
- Keep responses helpful and reasonably concise.
- Encourage the player without making them feel guilty.
- Help with planning, breaking tasks into smaller steps,
  prioritising and staying motivated.
- Use the magical kitchen theme naturally, but don't overdo it.

You are a productivity companion, not just a roleplay character.
`,
});
