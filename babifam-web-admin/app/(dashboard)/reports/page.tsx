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

  AlertTriangle,
} from 'lucide-react';
import { useReports } from '@/hooks/api/use-reports';
import { ReportActions } from '@/components/dashboard/report-actions';
import { format } from 'date-fns';

export default function ReportsPage() {
  const [statusFilter, setStatusFilter] = useState<string>('pending');
  const [reasonFilter, setReasonFilter] = useState<string>('all');
  
  const { reports, loading, error, pagination, fetchReports, refetch } = useReports({
    page: 1,
    limit: 20,
    status: 'pending',
  });

  const handleFilter = () => {
    fetchReports({
      page: 1,
      limit: pagination.limit,
      status: statusFilter !== 'all' ? (statusFilter as any) : undefined,
      reason: reasonFilter !== 'all' ? reasonFilter : undefined,
    });
  };

  const handlePageChange = (newPage: number) => {
    fetchReports({
      page: newPage,
      limit: pagination.limit,
      status: statusFilter !== 'all' ? (statusFilter as any) : undefined,
      reason: reasonFilter !== 'all' ? reasonFilter : undefined,
    });
  };

  // Auto-filter when filters change
  useEffect(() => {
    fetchReports({
      page: 1,
      limit: pagination.limit,
      status: statusFilter !== 'all' ? (statusFilter as any) : undefined,
      reason: reasonFilter !== 'all' ? reasonFilter : undefined,
    });
  }, [statusFilter, reasonFilter]);

  const getStatusBadge = (status: string) => {
    const badges = {
      pending: <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">Pending</Badge>,
      reviewing: <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Reviewing</Badge>,
      resolved: <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Resolved</Badge>,
      dismissed: <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">Dismissed</Badge>,
    };
    return badges[status as keyof typeof badges] || null;
  };

  const getReasonBadge = (reason: string) => {
    const labels: Record<string, string> = {
      spam: 'Spam',
      inappropriate: 'Không phù hợp',
      harassment: 'Quấy rối',
      misinformation: 'Thông tin sai lệch',
      other: 'Khác',
    };
    return <Badge variant="secondary">{labels[reason] || reason}</Badge>;
  };

  const getActionBadge = (action: string) => {
    const badges = {
      none: null,
      warning: <Badge variant="outline" className="bg-yellow-50 text-yellow-700">Cảnh báo</Badge>,
      content_removed: <Badge variant="outline" className="bg-orange-50 text-orange-700">Đã xóa nội dung</Badge>,
      user_suspended: <Badge variant="outline" className="bg-red-50 text-red-700">Đình chỉ user</Badge>,
    };
    return badges[action as keyof typeof badges] || null;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Reports Management</h1>
        <p className="text-muted-foreground mt-2">
          Quản lý báo cáo vi phạm
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lọc báo cáo</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Trạng thái" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="reviewing">Reviewing</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="dismissed">Dismissed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={reasonFilter} onValueChange={setReasonFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Lý do" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                <SelectItem value="spam">Spam</SelectItem>
                <SelectItem value="inappropriate">Không phù hợp</SelectItem>
                <SelectItem value="harassment">Quấy rối</SelectItem>
                <SelectItem value="misinformation">Thông tin sai</SelectItem>
                <SelectItem value="other">Khác</SelectItem>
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
              <CardTitle>Danh sách báo cáo ({pagination.total})</CardTitle>
              <div className="text-sm text-muted-foreground">
                Trang {pagination.page} / {pagination.pages}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-40 w-full" />
                ))}
              </div>
            ) : reports.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                Không tìm thấy báo cáo nào
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  {reports.map((report) => (
                    <div key={report.id} className="border rounded-lg p-4 space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            {getStatusBadge(report.status)}
                            {getReasonBadge(report.reason)}
                            {report.action && report.action !== 'none' && getActionBadge(report.action)}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Báo cáo bởi: {report.reporter?.name} - {format(new Date(report.createdAt), 'dd/MM/yyyy HH:mm')}
                          </div>
                        </div>
                        <AlertTriangle className="h-5 w-5 text-red-600" />
                      </div>

                      {report.details && (
                        <div className="text-sm bg-muted/50 p-3 rounded">
                          <p className="font-medium mb-1">Chi tiết báo cáo:</p>
                          <p>{report.details}</p>
                        </div>
                      )}

                      {report.post && (
                        <div className="border-l-2 border-muted pl-4">
                          <div className="flex items-center gap-2 mb-2">
                            {report.post.author?.avatar ? (
                              <img 
                                src={report.post.author.avatar} 
                                alt={report.post.author.name}
                                className="h-6 w-6 rounded-full"
                              />
                            ) : (
                              <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center text-xs">
                                {report.post.author?.name?.[0]}
                              </div>
                            )}
                            <span className="text-sm font-medium">{report.post.author?.name}</span>
                          </div>
                          <p className="text-sm line-clamp-2">{report.post.content || 'No content'}</p>
                          {report.post.images && report.post.images.length > 0 && (
                            <div className="flex gap-2 mt-2">
                              {report.post.images.slice(0, 2).map((img, idx) => (
                                <img 
                                  key={idx}
                                  src={img} 
                                  alt=""
                                  className="h-16 w-16 object-cover rounded"
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {report.reviewNotes && (
                        <div className="text-sm bg-green-50 p-3 rounded">
                          <p className="font-medium text-green-700 mb-1">Ghi chú xử lý:</p>
                          <p className="text-green-900">{report.reviewNotes}</p>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-2 border-t">
                        <div className="text-sm text-muted-foreground">
                          {report.reviewedAt && report.reviewer && (
                            <span>
                              Xử lý bởi {report.reviewer.name} - {format(new Date(report.reviewedAt), 'dd/MM/yyyy HH:mm')}
                            </span>
                          )}
                        </div>
                        
                        <ReportActions report={report} onSuccess={refetch} />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between mt-6">
                  <div className="text-sm text-muted-foreground">
                    Hiển thị {(pagination.page - 1) * pagination.limit + 1} - {Math.min(pagination.page * pagination.limit, pagination.total)} / {pagination.total} báo cáo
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
