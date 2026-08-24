export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://advaninch.com";
export const defaultOgImage = "/images/orbit-owned/apple-liquid-hero.png";
export const siteName = "ADVANINCH";
export const legalBusinessName = "ADVANINCH INC";
export const supportEmail = "support@advenorace.com";
export const businessAddress = "1214 W Myrtle St, Fort Collins, Colorado 80521, United States";
export const businessLocation = "Fort Collins, Colorado";
export const businessPhone = "818-850-1523";
export const entityId = "20261604402";
export const entityJurisdiction = "Colorado";
export const entityType = "Corporation";
export const authorizedRepresentative = "Aanchal Advani";

export function absoluteUrl(path: string) {
  return new URL(path, siteUrl).toString();
}
