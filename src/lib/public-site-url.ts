type PublicUrlEnvironment = {
  [name: string]: string | undefined;
  NEXT_PUBLIC_SITE_URL?: string;
  NEXT_PUBLIC_BASE_URL?: string;
  VERCEL_PROJECT_PRODUCTION_URL?: string;
  VERCEL_URL?: string;
};

function normalizeHost(value: string | undefined): string | null {
  if (!value?.trim()) return null;

  const candidate = value.trim();
  const withProtocol = /^https?:\/\//i.test(candidate)
    ? candidate
    : `https://${candidate}`;

  try {
    const url = new URL(withProtocol);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

function isApiBaseUrl(value: string): boolean {
  try {
    const candidate = value.trim();
    const withProtocol = /^https?:\/\//i.test(candidate)
      ? candidate
      : `https://${candidate}`;
    return new URL(withProtocol).pathname
      .split("/")
      .some((segment) => segment.toLowerCase() === "api");
  } catch {
    return false;
  }
}

export function resolvePublicSiteUrl(
  environment: PublicUrlEnvironment = process.env,
): string {
  const explicitSiteUrl = normalizeHost(environment.NEXT_PUBLIC_SITE_URL);
  if (explicitSiteUrl) return explicitSiteUrl;

  const configuredBaseUrl = environment.NEXT_PUBLIC_BASE_URL;
  if (configuredBaseUrl && !isApiBaseUrl(configuredBaseUrl)) {
    const publicBaseUrl = normalizeHost(configuredBaseUrl);
    if (publicBaseUrl) return publicBaseUrl;
  }

  const productionProjectUrl = normalizeHost(
    environment.VERCEL_PROJECT_PRODUCTION_URL,
  );
  if (productionProjectUrl) return productionProjectUrl;

  const deploymentUrl = normalizeHost(environment.VERCEL_URL);
  if (deploymentUrl) return deploymentUrl;

  return "http://localhost:3000";
}
