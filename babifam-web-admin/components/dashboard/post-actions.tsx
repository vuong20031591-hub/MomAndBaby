'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Eye, EyeOff, Trash2 } from 'lucide-react';
import { postsAPI } from '@/lib/api';
import { toast } from 'sonner';
import type { Post } from '@/types/models';

interface PostActionsProps {
  post: Post;
  onSuccess: () => void;
}

export function PostActions({ post, onSuccess }: PostActionsProps) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [hideLoading, setHideLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const handleToggleVisibility = async () => {
    setHideLoading(true);
    try {
      const response = await postsAPI.hide(post.id);
      
      if (response.success) {
        toast.success(`${post.isActive ? 'Ẩn' : 'Hiện'} bài viết thành công`);
        onSuccess();
      } else {
        toast.error(response.message || 'Thao tác thất bại');
      }
    } catch (error: any) {
      toast.error(error.message || 'Có lỗi xảy ra');
    } finally {
      setHideLoading(false);
    }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      const response = await postsAPI.delete(post.id);
      
      if (response.success) {
        toast.success('Xóa bài viết thành công');
        onSuccess();
        setDeleteOpen(false);
      } else {
        toast.error(response.message || 'Xóa thất bại');
      }
    } catch (error: any) {
      toast.error(error.message || 'Có lỗi xảy ra');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <>
      <div className="flex items-center gap-2">
        <Button 
          variant="ghost" 
          size="sm"
          className={post.isActive ? 'text-yellow-600' : 'text-green-600'}
          onClick={handleToggleVisibility}
          disabled={hideLoading}
        >
          {post.isActive ? (
            <>
              <EyeOff className="h-4 w-4 mr-1" />
              Ẩn
            </>
          ) : (
            <>
              <Eye className="h-4 w-4 mr-1" />
              Hiện
            </>
          )}
        </Button>
        <Button 
          variant="ghost" 
          size="sm" 
          className="text-red-600"
          onClick={() => setDeleteOpen(true)}
        >
          <Trash2 className="h-4 w-4 mr-1" />
          Xóa
        </Button>
      </div>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa bài viết</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc muốn xóa bài viết này? Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleteLoading}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleteLoading ? 'Đang xóa...' : 'Xóa vĩnh viễn'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
