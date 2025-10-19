'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { CheckCircle, XCircle } from 'lucide-react';
import { reportsAPI } from '@/lib/api';
import { toast } from 'sonner';
import type { PostReport } from '@/types/models';

interface ReportActionsProps {
  report: PostReport;
  onSuccess: () => void;
}

export function ReportActions({ report, onSuccess }: ReportActionsProps) {
  const [resolveOpen, setResolveOpen] = useState(false);
  const [dismissOpen, setDismissOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [action, setAction] = useState('warning');
  const [notes, setNotes] = useState('');

  const handleResolve = async () => {
    setLoading(true);
    try {
      const response = await reportsAPI.updateStatus(
        report.id,
        'resolved',
        action,
        notes
      );
      
      if (response.success) {
        toast.success('Xử lý báo cáo thành công');
        onSuccess();
        setResolveOpen(false);
        setNotes('');
      } else {
        toast.error(response.message || 'Xử lý thất bại');
      }
    } catch (error: any) {
      toast.error(error.message || 'Có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  };

  const handleDismiss = async () => {
    setLoading(true);
    try {
      const response = await reportsAPI.dismiss(report.id, notes);
      
      if (response.success) {
        toast.success('Dismiss báo cáo thành công');
        onSuccess();
        setDismissOpen(false);
        setNotes('');
      } else {
        toast.error(response.message || 'Dismiss thất bại');
      }
    } catch (error: any) {
      toast.error(error.message || 'Có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  };

  if (report.status !== 'pending') {
    return null;
  }

  return (
    <>
      <div className="flex items-center gap-2">
        <Button 
          variant="default" 
          size="sm" 
          className="bg-green-600 hover:bg-green-700"
          onClick={() => setResolveOpen(true)}
        >
          <CheckCircle className="h-4 w-4 mr-1" />
          Xử lý
        </Button>
        <Button 
          variant="outline" 
          size="sm" 
          className="text-red-600"
          onClick={() => setDismissOpen(true)}
        >
          <XCircle className="h-4 w-4 mr-1" />
          Dismiss
        </Button>
      </div>

      {/* Resolve Dialog */}
      <Dialog open={resolveOpen} onOpenChange={setResolveOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Xử lý báo cáo</DialogTitle>
            <DialogDescription>
              Chọn hành động xử lý cho báo cáo này
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="action">Hành động</Label>
              <Select value={action} onValueChange={setAction}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Không có hành động</SelectItem>
                  <SelectItem value="warning">Cảnh báo user</SelectItem>
                  <SelectItem value="content_removed">Xóa nội dung vi phạm</SelectItem>
                  <SelectItem value="user_suspended">Đình chỉ tài khoản</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="notes">Ghi chú xử lý</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Nhập lý do xử lý..."
                rows={4}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setResolveOpen(false)}>
              Hủy
            </Button>
            <Button onClick={handleResolve} disabled={loading}>
              {loading ? 'Đang xử lý...' : 'Xác nhận'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dismiss Dialog */}
      <Dialog open={dismissOpen} onOpenChange={setDismissOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Dismiss báo cáo</DialogTitle>
            <DialogDescription>
              Báo cáo này không vi phạm quy định. Nhập lý do dismiss.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="dismiss-notes">Lý do dismiss</Label>
              <Textarea
                id="dismiss-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ví dụ: Báo cáo sai, nội dung không vi phạm..."
                rows={4}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setDismissOpen(false)}>
              Hủy
            </Button>
            <Button onClick={handleDismiss} disabled={loading}>
              {loading ? 'Đang xử lý...' : 'Dismiss'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
