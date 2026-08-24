export type PrivacyPreferences = {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  personalization: boolean;
  saleShareOptOut: boolean;
  gpcDetected: boolean;
  updatedAt: string;
};

export function createDefaultPrivacyPreferences(gpcDetected = false): PrivacyPreferences {
  return {
    necessary: true,
    analytics: false,
    marketing: false,
    personalization: false,
    saleShareOptOut: gpcDetected,
    gpcDetected,
    updatedAt: new Date().toISOString()
  };
}

export function updatePrivacyPreferences(
  current: PrivacyPreferences,
  updates: Partial<Pick<PrivacyPreferences, "analytics" | "marketing" | "personalization" | "saleShareOptOut" | "gpcDetected">>
): PrivacyPreferences {
  const gpcDetected = updates.gpcDetected ?? current.gpcDetected;
  return {
    necessary: true,
    analytics: updates.analytics ?? current.analytics,
    marketing: gpcDetected ? false : updates.marketing ?? current.marketing,
    personalization: updates.personalization ?? current.personalization,
    saleShareOptOut: gpcDetected ? true : updates.saleShareOptOut ?? current.saleShareOptOut,
    gpcDetected,
    updatedAt: new Date().toISOString()
  };
}

export function sanitizePrivacyPreferences(value: unknown, gpcDetected = false): PrivacyPreferences {
  if (!value || typeof value !== "object") return createDefaultPrivacyPreferences(gpcDetected);
  const candidate = value as Partial<PrivacyPreferences>;
  return {
    necessary: true,
    analytics: Boolean(candidate.analytics),
    marketing: gpcDetected ? false : Boolean(candidate.marketing),
    personalization: Boolean(candidate.personalization),
    saleShareOptOut: Boolean(candidate.saleShareOptOut ?? gpcDetected),
    gpcDetected: Boolean(candidate.gpcDetected ?? gpcDetected),
    updatedAt: typeof candidate.updatedAt === "string" ? candidate.updatedAt : new Date().toISOString()
  };
}
