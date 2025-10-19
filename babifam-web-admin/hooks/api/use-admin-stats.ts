'use client';

import { useEffect, useState } from 'react';
import { dashboardAPI } from '@/lib/api';

interface DashboardStats {
  totalUsers: number;
  pregnantUsers: number;
  familyUsers: number;
  totalPosts: number;
  activePosts: number;
  pendingReports: number;
  totalArticles: number;
  todayUsers: number;
}

interface UseAdminStatsReturn {
  stats: DashboardStats | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useAdminStats(): UseAdminStatsReturn {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await dashboardAPI.getStats();
      
      if (response.success && response.data) {
        setStats(response.data.stats);
      } else {
        throw new Error(response.message || 'Failed to fetch stats');
      }
    } catch (err: any) {
      console.error('Failed to fetch dashboard stats:', err);
      setError(err.message || 'Failed to load dashboard statistics');
      setStats(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return {
    stats,
    loading,
    error,
    refetch: fetchStats,
  };
}
