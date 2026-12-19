const requiredEnvVars = [
  "DATABASE_URL",
  "ADMIN_EMAIL",
  "ADMIN_PASSWORD",
  "BETTER_AUTH_SECRET",
  "BETTER_AUTH_URL",
  "NEXT_PUBLIC_APP_URL",
  "UPLOADTHING_TOKEN",
] as const;

function validateEnv() {
  const missing: string[] = [];
  for (const key of requiredEnvVars) {
    if (!process.env[key]) {
      missing.push(key);
    }
  }
  if (missing.length > 0) {
    console.error("[env] Missing required environment variables:", missing.join(", "));
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}`,
    );
  }
  console.log("[env] Core environment variables validated.");
}

validateEnv();

export function requireGeminiApiKey(): string {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("[env] GEMINI_API_KEY is not configured.");
    throw new Error(
      "GEMINI_API_KEY belum dikonfigurasi pada variabel lingkungan server.",
    );
  }
  return apiKey;
}

export const env = {
  DATABASE_URL: process.env.DATABASE_URL!,
  ADMIN_EMAIL: process.env.ADMIN_EMAIL!,
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD!,
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET!,
  BETTER_AUTH_URL: process.env.BETTER_AUTH_URL!,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL!,
  UPLOADTHING_TOKEN: process.env.UPLOADTHING_TOKEN!,
  GEMINI_API_KEY: process.env.GEMINI_API_KEY ?? "",
  GEMINI_MODEL: process.env.GEMINI_MODEL ?? "gemini-4-hydrogen",
  GEMINI_EMBEDDING_MODEL:
    process.env.GEMINI_EMBEDDING_MODEL ?? "gemini-embedding-001",
};
