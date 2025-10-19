'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, FileText, AlertCircle, BookOpen, RefreshCw, UserCheck } from 'lucide-react';
import { useAdminStats } from '@/hooks/api/use-admin-stats';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  const { stats, loading, error, refetch } = useAdminStats();

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Tổng quan hệ thống BabiFam
          </p>
        </div>

        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive">Lỗi tải dữ liệu</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button onClick={refetch} variant="outline">
              <RefreshCw className="mr-2 h-4 w-4" />
              Thử lại
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const statCards = stats
    ? [
        {
          title: 'Tổng người dùng',
          value: stats.totalUsers.toLocaleString(),
          icon: Users,
          description: `${stats.pregnantUsers} mẹ bầu, ${stats.familyUsers} gia đình`,
          color: 'text-blue-600',
        },
        {
          title: 'Người dùng mới hôm nay',
          value: stats.todayUsers.toLocaleString(),
          icon: UserCheck,
          description: 'Đăng ký trong ngày',
          color: 'text-green-600',
        },
        {
          title: 'Bài viết',
          value: stats.totalPosts.toLocaleString(),
          icon: FileText,
          description: `${stats.activePosts} đang hoạt động`,
          color: 'text-purple-600',
        },
        {
          title: 'Báo cáo chờ xử lý',
          value: stats.pendingReports.toLocaleString(),
          icon: AlertCircle,
          description: 'Cần xem xét',
          color: stats.pendingReports > 0 ? 'text-red-600' : 'text-green-600',
        },
        {
          title: 'Bài viết cẩm nang',
          value: stats.totalArticles.toLocaleString(),
          icon: BookOpen,
          description: 'Nội dung hướng dẫn',
          color: 'text-orange-600',
        },
      ]
    : [];

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Dashboard</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1 sm:mt-2">
            Tổng quan hệ thống BabiFam
          </p>
        </div>
        <Button onClick={refetch} variant="outline" size="sm" disabled={loading} className="w-full sm:w-auto">
          <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Làm mới
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-4 rounded-full" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16 mb-2" />
                <Skeleton className="h-3 w-32" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </CardTitle>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </CardHeader>
                <CardContent>
                  <div className={`text-xl sm:text-2xl font-bold ${stat.color}`}>
                    {stat.value}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {stat.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Phân bố người dùng</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            ) : stats ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <UserCheck className="h-4 w-4 text-pink-600" />
                    <span className="text-sm font-medium">Mẹ bầu</span>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold">{stats.pregnantUsers}</div>
                    <div className="text-xs text-muted-foreground">
                      {((stats.pregnantUsers / stats.totalUsers) * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-pink-600"
                    style={{
                      width: `${(stats.pregnantUsers / stats.totalUsers) * 100}%`,
                    }}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-blue-600" />
                    <span className="text-sm font-medium">Gia đình</span>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold">{stats.familyUsers}</div>
                    <div className="text-xs text-muted-foreground">
                      {((stats.familyUsers / stats.totalUsers) * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600"
                    style={{
                      width: `${(stats.familyUsers / stats.totalUsers) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Hoạt động hệ thống</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            ) : stats ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="text-sm font-medium">Bài viết hoạt động</div>
                    <div className="text-xs text-muted-foreground">
                      {((stats.activePosts / stats.totalPosts) * 100).toFixed(1)}% tổng số
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-green-600">
                    {stats.activePosts}
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="text-sm font-medium">Báo cáo chờ xử lý</div>
                    <div className="text-xs text-muted-foreground">
                      Cần xem xét ngay
                    </div>
                  </div>
                  <div className={`text-2xl font-bold ${stats.pendingReports > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {stats.pendingReports}
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="text-sm font-medium">Người dùng mới hôm nay</div>
                    <div className="text-xs text-muted-foreground">
                      Đăng ký trong ngày
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-blue-600">
                    {stats.todayUsers}
                  </div>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Chào mừng đến với BabiFam Admin</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Hệ thống quản trị cho ứng dụng Mẹ bầu & Gia đình. 
            Sử dụng sidebar để điều hướng đến các tính năng quản lý.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
