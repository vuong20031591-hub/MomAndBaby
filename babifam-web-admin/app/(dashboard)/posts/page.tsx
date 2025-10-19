'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  RefreshCw, 
  ChevronLeft, 
  ChevronRight,

  Heart,
  MessageCircle,
  Share2,
} from 'lucide-react';
import { usePosts } from '@/hooks/api/use-posts';
import { PostActions } from '@/components/dashboard/post-actions';
import { format } from 'date-fns';

export default function PostsPage() {
  const [visibilityFilter, setVisibilityFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  
  const { posts, loading, error, pagination, fetchPosts, refetch } = usePosts();

  const handleFilter = () => {
    fetchPosts({
      page: 1,
      limit: pagination.limit,
      visibility: visibilityFilter !== 'all' ? (visibilityFilter as any) : undefined,
      category: categoryFilter !== 'all' ? categoryFilter : undefined,
    });
  };

  const handlePageChange = (newPage: number) => {
    fetchPosts({
      page: newPage,
      limit: pagination.limit,
      visibility: visibilityFilter !== 'all' ? (visibilityFilter as any) : undefined,
      category: categoryFilter !== 'all' ? categoryFilter : undefined,
    });
  };

  // Auto-filter when filters change
  useEffect(() => {
    fetchPosts({
      page: 1,
      limit: pagination.limit,
      visibility: visibilityFilter !== 'all' ? (visibilityFilter as any) : undefined,
      category: categoryFilter !== 'all' ? categoryFilter : undefined,
    });
  }, [visibilityFilter, categoryFilter]);

  const getVisibilityBadge = (visibility: string) => {
    const badges = {
      public: <Badge variant="default">Public</Badge>,
      family: <Badge variant="secondary">Family</Badge>,
      private: <Badge variant="outline">Private</Badge>,
    };
    return badges[visibility as keyof typeof badges] || null;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Posts Management</h1>
        <p className="text-muted-foreground mt-2">
          Quản lý bài viết trong hệ thống
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lọc bài viết</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <Select value={visibilityFilter} onValueChange={setVisibilityFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Quyền riêng tư" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                <SelectItem value="public">Public</SelectItem>
                <SelectItem value="family">Family</SelectItem>
                <SelectItem value="private">Private</SelectItem>
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Danh mục" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                <SelectItem value="pregnancy_tips">Pregnancy Tips</SelectItem>
                <SelectItem value="baby_care">Baby Care</SelectItem>
                <SelectItem value="health">Health</SelectItem>
                <SelectItem value="general">General</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={handleFilter}>
              Áp dụng
            </Button>
            <Button variant="outline" onClick={refetch}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </CardContent>
      </Card>

      {error ? (
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive">Lỗi tải dữ liệu</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">{error}</p>
            <Button onClick={refetch} variant="outline">
              <RefreshCw className="mr-2 h-4 w-4" />
              Thử lại
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Danh sách bài viết ({pagination.total})</CardTitle>
              <div className="text-sm text-muted-foreground">
                Trang {pagination.page} / {pagination.pages}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-32 w-full" />
                ))}
              </div>
            ) : posts.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                Không tìm thấy bài viết nào
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  {posts.map((post) => (
                    <div key={post.id} className="border rounded-lg p-4 space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3 flex-1">
                          {post.author?.avatar ? (
                            <img 
                              src={post.author.avatar} 
                              alt={post.author.name}
                              className="h-10 w-10 rounded-full"
                            />
                          ) : (
                            <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                              {post.author?.name[0]}
                            </div>
                          )}
                          <div className="flex-1">
                            <div className="font-medium">{post.author?.name}</div>
                            <div className="text-sm text-muted-foreground">
                              {format(new Date(post.createdAt), 'dd/MM/yyyy HH:mm')}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {getVisibilityBadge(post.visibility)}
                          {!post.isActive && (
                            <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                              Hidden
                            </Badge>
                          )}
                          {post.isReported && (
                            <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                              Reported
                            </Badge>
                          )}
                        </div>
                      </div>

                      <div className="text-sm">
                        <p className="line-clamp-3">{post.content || 'No content'}</p>
                      </div>

                      {post.images && post.images.length > 0 && (
                        <div className="flex gap-2 overflow-x-auto">
                          {post.images.slice(0, 3).map((img, idx) => (
                            <img 
                              key={idx}
                              src={img} 
                              alt=""
                              className="h-20 w-20 object-cover rounded"
                            />
                          ))}
                          {post.images.length > 3 && (
                            <div className="h-20 w-20 bg-muted rounded flex items-center justify-center text-sm">
                              +{post.images.length - 3}
                            </div>
                          )}
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-2 border-t">
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Heart className="h-4 w-4" />
                            {post.engagement.likesCount}
                          </span>
                          <span className="flex items-center gap-1">
                            <MessageCircle className="h-4 w-4" />
                            {post.engagement.commentsCount}
                          </span>
                          <span className="flex items-center gap-1">
                            <Share2 className="h-4 w-4" />
                            {post.engagement.sharesCount}
                          </span>
                        </div>
                        
                        <PostActions post={post} onSuccess={refetch} />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between mt-6">
                  <div className="text-sm text-muted-foreground">
                    Hiển thị {(pagination.page - 1) * pagination.limit + 1} - {Math.min(pagination.page * pagination.limit, pagination.total)} / {pagination.total} bài viết
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(pagination.page - 1)}
                      disabled={pagination.page === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Trước
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(pagination.page + 1)}
                      disabled={pagination.page === pagination.pages}
                    >
                      Sau
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
