'use client';

import { useState, useEffect } from 'react';
import { postsAPI } from '@/lib/api';
import type { Post } from '@/types/models';
import type { PostQueryParams } from '@/types/api';

interface UsePostsReturn {
  posts: Post[];
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  fetchPosts: (params?: PostQueryParams) => Promise<void>;
  refetch: () => Promise<void>;
}

export function usePosts(initialParams?: PostQueryParams): UsePostsReturn {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [params, setParams] = useState<PostQueryParams>(initialParams || { page: 1, limit: 20 });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0,
  });

  const fetchPosts = async (newParams?: PostQueryParams) => {
    try {
      setLoading(true);
      setError(null);

      const queryParams = newParams || params;
      setParams(queryParams);

      const response = await postsAPI.getAll(queryParams);

      if (response.success && response.data) {
        setPosts(response.data.items || []);
        setPagination(response.data.pagination);
      } else {
        throw new Error(response.message || 'Failed to fetch posts');
      }
    } catch (err: any) {
      console.error('Failed to fetch posts:', err);
      setError(err.message || 'Failed to load posts');
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  const refetch = () => fetchPosts(params);

  useEffect(() => {
    fetchPosts();
  }, []);

  return {
    posts,
    loading,
    error,
    pagination,
    fetchPosts,
    refetch,
  };
}
