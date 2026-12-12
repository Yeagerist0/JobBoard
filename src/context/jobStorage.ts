import { Job, JobSearchParams } from '../types/job';

export function readStoredSearchParams(
  raw: string | null,
  defaults: JobSearchParams
): JobSearchParams {
  if (!raw) return { ...defaults };

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ...defaults };
    }
    const obj = parsed as Record<string, unknown>;
    const rawPage = obj.page;
    const page =
      typeof rawPage === 'number' && Number.isInteger(rawPage) && rawPage >= 1
        ? rawPage
        : defaults.page;

    return {
      query: typeof obj.query === 'string' ? obj.query : defaults.query,
      location: typeof obj.location === 'string' ? obj.location : defaults.location,
      jobType: typeof obj.jobType === 'string' ? obj.jobType : defaults.jobType,
      experience: typeof obj.experience === 'string' ? obj.experience : defaults.experience,
      page,
    };
  } catch {
    return { ...defaults };
  }
}

export function readStoredSavedJobs(raw: string | null): string[] {
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const seen = new Set<string>();
    const ids: string[] = [];
    for (const item of parsed) {
      if (typeof item === 'string') {
        const trimmed = item.trim();
        if (trimmed && !seen.has(trimmed)) {
          seen.add(trimmed);
          ids.push(trimmed);
        }
      }
    }
    return ids;
  } catch {
    return [];
  }
}

export function mergePaginatedJobs(
  existing: Job[],
  incoming: Job[],
  page: number
): Job[] {
  if (page <= 1) {
    return [...incoming];
  }
  const seen = new Set(existing.map((job) => job.job_id));
  const merged = [...existing];
  for (const job of incoming) {
    if (!seen.has(job.job_id)) {
      seen.add(job.job_id);
      merged.push(job);
    }
  }
  return merged;
}
