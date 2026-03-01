const PROVIDER_ENV = {
  openai: { envVar: "OPENAI_API_KEY", name: "OpenAI", currency: "USD" },
  anthropic: {
    envVar: "ANTHROPIC_API_KEY",
    name: "Anthropic",
    currency: "USD",
  },
  kimi: { envVar: "MOONSHOT_API_KEY", name: "Kimi", currency: "USD" },
  minimax: { envVar: "MINIMAX_API_KEY", name: "MiniMax", currency: "USD" },
} as const;

export type ProviderId = keyof typeof PROVIDER_ENV;

export function detectProviders(): string[] {
  return Object.entries(PROVIDER_ENV)
    .filter(([_, { envVar }]) => !!process.env[envVar])
    .map(([id]) => id);
}

export function getProviderName(providerId: string): string {
  return PROVIDER_ENV[providerId as ProviderId]?.name || providerId;
}

export function getProviderCurrency(providerId: string): string {
  return PROVIDER_ENV[providerId as ProviderId]?.currency || "USD";
}

export function getProviderEnvVar(providerId: string): string {
  return (
    PROVIDER_ENV[providerId as ProviderId]?.envVar ||
    providerId.toUpperCase() + "_API_KEY"
  );
}
