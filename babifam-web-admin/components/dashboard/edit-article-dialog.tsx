'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArticleContentEditor } from './article-content-editor';
import { handbookAPI } from '@/lib/api';
import { toast } from 'sonner';
import type { HandbookCategory, HandbookArticle } from '@/types/models';
import type { HandbookContentBlock } from '@/lib/blocknote-converter';

interface EditArticleDialogProps {
  article: HandbookArticle | null;
  categories: HandbookCategory[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function EditArticleDialog({ article, categories, open, onOpenChange, onSuccess }: EditArticleDialogProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    categoryId: '',
    title: '',
    description: '',
    thumbnail: '',
    tags: '',
    references: '',
    order: 0,
    allowComments: true,
    slug: '',
    contents: [] as HandbookContentBlock[],
  });

  useEffect(() => {
    if (article) {
      setFormData({
        categoryId: article.categoryId || '',
        title: article.title || '',
        description: article.description || '',
        thumbnail: article.thumbnail || '',
        tags: article.tags?.join(', ') || '',
        references: article.references?.join('\n') || '',
        order: article.order || 0,
        allowComments: article.allowComments ?? true,
        slug: article.slug || '',
        contents: article.contents || [],
      });
    }
  }, [article, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!article) return;
    
    setLoading(true);
    try {
      const response = await handbookAPI.updateArticle(article._id, {
        categoryId: formData.categoryId,
        title: formData.title,
        description: formData.description,
        thumbnail: formData.thumbnail,
        tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
        references: formData.references.split('\n').map(r => r.trim()).filter(Boolean),
        order: formData.order,
        allowComments: formData.allowComments,
        slug: formData.slug,
        contents: formData.contents,
      });
      
      if (response.success) {
        toast.success('Cập nhật bài viết thành công');
        onSuccess();
        onOpenChange(false);
      } else {
        toast.error(response.message || 'Cập nhật thất bại');
      }
    } catch (error: any) {
      toast.error(error.message || 'Có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  };

  if (!article) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Chỉnh sửa bài viết</DialogTitle>
            <DialogDescription>
              Cập nhật thông tin cho {article.title}
            </DialogDescription>
          </DialogHeader>
          
          <Tabs defaultValue="metadata" className="py-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="metadata">Thông tin</TabsTrigger>
              <TabsTrigger value="content">Nội dung</TabsTrigger>
            </TabsList>

            <TabsContent value="metadata" className="space-y-4 mt-4">
            <div className="grid gap-2">
              <Label htmlFor="articleId">Article ID</Label>
              <Input
                id="articleId"
                value={article.articleId}
                disabled
                className="bg-muted"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="categoryId">Danh mục *</Label>
              <Select 
                value={formData.categoryId} 
                onValueChange={(v) => setFormData({ ...formData, categoryId: v })}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Chọn danh mục" />
                </SelectTrigger>
                <SelectContent>
                  {categories?.length > 0 ? (
                    categories.map((cat) => (
                      <SelectItem key={cat.categoryId} value={cat.categoryId}>
                        {cat.title}
                      </SelectItem>
                    ))
                  ) : (
                    <div className="px-2 py-1.5 text-sm text-muted-foreground">
                      Chưa có danh mục nào
                    </div>
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="title">Tiêu đề *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="description">Mô tả *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="thumbnail">URL hình đại diện *</Label>
              <Input
                id="thumbnail"
                type="url"
                value={formData.thumbnail}
                onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="tags">Tags (phân cách bằng dấu phẩy)</Label>
              <Input
                id="tags"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                placeholder="thai kỳ, sức khỏe, tuần 1"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="references">Tài liệu tham khảo (mỗi dòng một link)</Label>
              <Textarea
                id="references"
                value={formData.references}
                onChange={(e) => setFormData({ ...formData, references: e.target.value })}
                placeholder="https://example.com/article1&#10;https://example.com/article2"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="order">Thứ tự hiển thị</Label>
                <Input
                  id="order"
                  type="number"
                  min="0"
                  value={formData.order}
                  onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="slug">SEO Slug</Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="tuan-1-thai-ky"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="allowComments"
                checked={formData.allowComments}
                onChange={(e) => setFormData({ ...formData, allowComments: e.target.checked })}
                className="h-4 w-4 rounded border-gray-300"
              />
              <Label htmlFor="allowComments" className="cursor-pointer">
                Cho phép bình luận
              </Label>
            </div>
            </TabsContent>

            <TabsContent value="content" className="mt-4">
              <div className="space-y-2">
                <Label>Nội dung bài viết</Label>
                <div className="border rounded-md p-4 min-h-[400px]">
                  <ArticleContentEditor
                    initialContent={formData.contents}
                    onChange={(contents) => setFormData({ ...formData, contents })}
                  />
                </div>
              </div>
            </TabsContent>
          </Tabs>
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
