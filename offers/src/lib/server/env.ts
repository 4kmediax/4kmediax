import "server-only";

const read = (name: string) => process.env[name]?.trim() || undefined;

export const env = {
  supabaseUrl: read("SUPABASE_URL"),
  supabaseAnonKey: read("SUPABASE_ANON_KEY"),
  supabaseServiceKey: read("SUPABASE_SERVICE_ROLE_KEY"),
  hashSecret: read("HASH_SECRET"),
  turnstileSecret: read("TURNSTILE_SECRET_KEY"),
  resendKey: read("RESEND_API_KEY"),
  emailFrom: read("RESEND_FROM_EMAIL") ?? "team@4kmedia.in",
  emailTo: read("OFFERS_NOTIFY_EMAIL") ?? "team@4kmedia.in",
  gaId: read("NEXT_PUBLIC_GA_ID"),
  gaApiSecret: read("GA_API_SECRET"),
};

export const databaseConfigured = Boolean(env.supabaseUrl && env.supabaseServiceKey && env.hashSecret);
export const adminConfigured = Boolean(env.supabaseUrl && env.supabaseAnonKey);
