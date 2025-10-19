'use client';

import { useState, useEffect } from 'react';
import { usersAPI } from '@/lib/api';
import type { User } from '@/types/models';
import type { UserQueryParams } from '@/types/api';

interface UseUsersReturn {
  users: User[];
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  fetchUsers: (params?: UserQueryParams) => Promise<void>;
  refetch: () => Promise<void>;
}

export function useUsers(initialParams?: UserQueryParams): UseUsersReturn {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [params, setParams] = useState<UserQueryParams>(initialParams || { page: 1, limit: 20 });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0,
  });

  const fetchUsers = async (newParams?: UserQueryParams) => {
    try {
      setLoading(true);
      setError(null);

      const queryParams = newParams || params;
      setParams(queryParams);

      const response = await usersAPI.getAll(queryParams);

      if (response.success && response.data) {
        setUsers(response.data.items || []);
        setPagination(response.data.pagination);
      } else {
        throw new Error(response.message || 'Failed to fetch users');
      }
    } catch (err: any) {
      console.error('Failed to fetch users:', err);
      setError(err.message || 'Failed to load users');
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const refetch = () => fetchUsers(params);

  useEffect(() => {
    fetchUsers();
  }, []);

  return {
    users,
    loading,
    error,
    pagination,
    fetchUsers,
    refetch,
  };
}
