
import { initializeApp, getApps, getApp } from "firebase/app";

import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
  getToken,
} from "firebase/app-check";

import {
  getAI,
  getGenerativeModel,
  GoogleAIBackend,
} from "firebase/ai";

// Firebase configuration
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID!,
};

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

// App Check initialization
if (typeof window !== "undefined") {
  // Enable debug tokens only during local development.
  if (process.env.NODE_ENV !== "production") {
    (
      self as typeof self & {
        FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean;
      }
    ).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
  }

  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

  if (!siteKey) {
    throw new Error("Missing NEXT_PUBLIC_RECAPTCHA_SITE_KEY");
  }

  const appCheck = initializeAppCheck(app, {
    provider: new ReCaptchaEnterpriseProvider(siteKey),
    isTokenAutoRefreshEnabled: true,
  });

  // Diagnostic: check whether App Check can generate a token.
  // Never log the actual token.
  getToken(appCheck)
  .then((result) => {
    console.log("App Check diagnostic:", {
      tokenGenerated: Boolean(result.token),
      tokenLength: result.token.length,
    });
  })
  .catch((error) => {
    console.error("App Check diagnostic failed:", error);
  });
}

// Firebase AI
const firebaseAI = getAI(app, {
  backend: new GoogleAIBackend(),
});

export const mochiModel = getGenerativeModel(firebaseAI, {
  model: "gemini-3.5-flash-lite",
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
