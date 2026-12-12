import { describe, expect, it } from 'vitest';
import {
  mergePaginatedJobs,
  readStoredSavedJobs,
  readStoredSearchParams,
} from './jobStorage';
import type { Job, JobSearchParams } from '../types/job';

const defaults: JobSearchParams = {
  query: 'Software Developer',
  location: '',
  jobType: '',
  experience: '',
  page: 1,
};

function makeJob(id: string): Job {
  return {
    employer_name: 'Acme Corp',
    employer_logo: null,
    employer_website: null,
    job_id: id,
    job_title: `Engineer ${id}`,
    job_description: 'Build distributed systems.',
    job_country: 'US',
    job_employment_type: 'FULLTIME',
    job_city: 'Austin',
    job_state: 'TX',
    job_apply_link: 'https://example.com/apply',
    job_posted_at_datetime_utc: '2026-12-10T00:00:00Z',
    job_is_remote: true,
  };
}

describe('readStoredSearchParams', () => {
  it('falls back to defaults on corrupt JSON or wrong shapes', () => {
    expect(readStoredSearchParams(null, defaults)).toEqual(defaults);
    expect(readStoredSearchParams('{bad json', defaults)).toEqual(defaults);
    expect(readStoredSearchParams('["array"]', defaults)).toEqual(defaults);
  });

  it('sanitizes partial objects and invalid page numbers', () => {
    expect(
      readStoredSearchParams(
        JSON.stringify({ query: 'Security Engineer', page: -3, jobType: 42 }),
        defaults
      )
    ).toEqual({
      ...defaults,
      query: 'Security Engineer',
      page: 1,
    });
  });
});

describe('readStoredSavedJobs', () => {
  it('drops non-strings, blanks, duplicates, and corrupt payloads', () => {
    expect(readStoredSavedJobs('not-json')).toEqual([]);
    expect(readStoredSavedJobs('{"a":1}')).toEqual([]);
    expect(
      readStoredSavedJobs(JSON.stringify(['job-1', '', '  ', 123, 'job-1', ' job-2 ']))
    ).toEqual(['job-1', 'job-2']);
  });
});

describe('mergePaginatedJobs', () => {
  it('replaces on page 1 and deduplicates across appended pages', () => {
    const page1 = [makeJob('1'), makeJob('2')];
    const page2 = [makeJob('2'), makeJob('3')];
    expect(mergePaginatedJobs([makeJob('old')], page1, 1).map((j) => j.job_id)).toEqual([
      '1',
      '2',
    ]);
    expect(mergePaginatedJobs(page1, page2, 2).map((j) => j.job_id)).toEqual([
      '1',
      '2',
      '3',
    ]);
  });
});
