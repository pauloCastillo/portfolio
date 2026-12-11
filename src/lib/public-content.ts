import type { Experience, Project, Skill } from "@/types/general";

function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_BASE_URL?.replace(/\/+$/, "");
}

async function fetchPublicCollection<T>(resource: string): Promise<T[]> {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) return [];

  try {
    const response = await fetch(`${apiBaseUrl}/${resource}/`, { cache: "no-store" });
    if (!response.ok) return [];
    const collection: unknown = await response.json();
    return Array.isArray(collection) ? (collection as T[]) : [];
  } catch {
    return [];
  }
}

export async function getPublishedProjects(): Promise<Project[]> {
  return fetchPublicCollection<Project>("projects/published");
}

export async function getPublicExperiences(): Promise<Experience[]> {
  const experiences = await fetchPublicCollection<Experience>("experiences");
  return experiences
    .filter((experience) => experience.published)
    .sort((first, second) => Date.parse(second.start_date) - Date.parse(first.start_date));
}

export async function getPublicSkills(): Promise<Skill[]> {
  return fetchPublicCollection<Skill>("skills");
}

export function getPublicMediaUrl(imagePath: string): string {
  const apiUrl = getApiBaseUrl();
  if (!apiUrl) return imagePath;
  const apiOrigin = new URL(apiUrl);
  return new URL(imagePath, `${apiOrigin.origin}/`).toString();
}
