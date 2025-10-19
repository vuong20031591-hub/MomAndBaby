'use client';

import { useState, useEffect } from 'react';
import { reportsAPI } from '@/lib/api';
import type { PostReport } from '@/types/models';
import type { ReportQueryParams } from '@/types/api';

interface UseReportsReturn {
  reports: PostReport[];
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  fetchReports: (params?: ReportQueryParams) => Promise<void>;
  refetch: () => Promise<void>;
}

export function useReports(initialParams?: ReportQueryParams): UseReportsReturn {
  const [reports, setReports] = useState<PostReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [params, setParams] = useState<ReportQueryParams>(initialParams || { page: 1, limit: 20 });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0,
  });

  const fetchReports = async (newParams?: ReportQueryParams) => {
    try {
      setLoading(true);
      setError(null);

      const queryParams = newParams || params;
      setParams(queryParams);

      const response = await reportsAPI.getAll(queryParams);

      if (response.success && response.data) {
        setReports(response.data.items || []);
        setPagination(response.data.pagination);
      } else {
        throw new Error(response.message || 'Failed to fetch reports');
      }
    } catch (err: any) {
      console.error('Failed to fetch reports:', err);
      setError(err.message || 'Failed to load reports');
      setReports([]);
    } finally {
      setLoading(false);
    }
  };

  const refetch = () => fetchReports(params);

  useEffect(() => {
    fetchReports();
  }, []);

  return {
    reports,
    loading,
    error,
    pagination,
    fetchReports,
    refetch,
  };
}
