import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Job, JobSearchParams } from '../types/job';
import { searchJobs } from '../services/api';
import {
  mergePaginatedJobs,
  readStoredSavedJobs,
  readStoredSearchParams,
} from './jobStorage';

interface JobContextType {
  jobs: Job[];
  loading: boolean;
  error: string | null;
  searchParams: JobSearchParams;
  totalJobs: number;
  currentPage: number;
  totalPages: number;
  updateSearchParams: (params: Partial<JobSearchParams>) => void;
  fetchMoreJobs: () => void;
  savedJobs: string[];
  toggleSaveJob: (jobId: string) => void;
  isJobSaved: (jobId: string) => boolean;
  apiKey: string;
  setApiKey: (apiKey: string) => void;
}

const defaultSearchParams: JobSearchParams = {
  query: 'Software Developer',
  location: '',
  jobType: '',
  experience: '',
  page: 1
};

const JobContext = createContext<JobContextType | undefined>(undefined);

export const JobProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [apiKey, setApiKeyState] = useState(() => sessionStorage.getItem('rapidApiKey') || '');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchParams, setSearchParams] = useState<JobSearchParams>(() =>
    readStoredSearchParams(localStorage.getItem('jobSearchParams'), defaultSearchParams)
  );
  const [totalJobs, setTotalJobs] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [savedJobs, setSavedJobs] = useState<string[]>(() =>
    readStoredSavedJobs(localStorage.getItem('savedJobs'))
  );

  // Save params to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem('jobSearchParams', JSON.stringify(searchParams));
    } catch {
      // Ignore storage quota / private-mode write failures
    }
  }, [searchParams]);

  // Save bookmarked jobs to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('savedJobs', JSON.stringify(savedJobs));
    } catch {
      // Ignore storage quota / private-mode write failures
    }
  }, [savedJobs]);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await searchJobs(searchParams, apiKey);
      
      setJobs(prevJobs => mergePaginatedJobs(prevJobs, response.data, searchParams.page));
      
      setTotalJobs(response.total_jobs);
      setCurrentPage(response.current_page);
      setTotalPages(response.total_pages);
    } catch {
      setError('Failed to fetch jobs. Check your API key or try again later.');
    } finally {
      setLoading(false);
    }
  }, [searchParams, apiKey]);

  // Initial fetch and when search params change
  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const setApiKey = (key: string) => {
    const trimmed = key.trim();
    if (trimmed) sessionStorage.setItem('rapidApiKey', trimmed);
    else sessionStorage.removeItem('rapidApiKey');
    setApiKeyState(trimmed);
    setSearchParams(prev => ({ ...prev, page: 1 }));
  };

  const updateSearchParams = (params: Partial<JobSearchParams>) => {
    setSearchParams(prev => ({
      ...prev,
      ...params,
      // Reset page to 1 when search criteria changes
      page: params.query !== undefined || 
            params.location !== undefined || 
            params.jobType !== undefined || 
            params.experience !== undefined ? 1 : prev.page
    }));
  };

  const fetchMoreJobs = () => {
    if (currentPage < totalPages && !loading) {
      updateSearchParams({ page: searchParams.page + 1 });
    }
  };

  const toggleSaveJob = (jobId: string) => {
    setSavedJobs(prev => {
      if (prev.includes(jobId)) {
        return prev.filter(id => id !== jobId);
      } else {
        return [...prev, jobId];
      }
    });
  };

  const isJobSaved = (jobId: string) => {
    return savedJobs.includes(jobId);
  };

  return (
    <JobContext.Provider value={{
      jobs,
      loading,
      error,
      searchParams,
      totalJobs,
      currentPage,
      totalPages,
      updateSearchParams,
      fetchMoreJobs,
      savedJobs,
      toggleSaveJob,
      isJobSaved,
      apiKey,
      setApiKey
    }}>
      {children}
    </JobContext.Provider>
  );
};

export const useJobContext = (): JobContextType => {
  const context = useContext(JobContext);
  if (context === undefined) {
    throw new Error('useJobContext must be used within a JobProvider');
  }
  return context;
};
