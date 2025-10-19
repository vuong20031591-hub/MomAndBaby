'use client';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { handbookAPI } from '@/lib/api';
import type { HandbookContentBlock } from '@/lib/blocknote-converter';
import type { HandbookCategory } from '@/types/models';
import { RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { ArticleContentEditor } from './article-content-editor';

interface CreateArticleDialogProps {
  categories: HandbookCategory[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function CreateArticleDialog({ categories, open, onOpenChange, onSuccess }: CreateArticleDialogProps) {
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [formData, setFormData] = useState({
    articleId: '',
    categoryId: '',
    title: '',
    description: '',
    metaDescription: '',
    focusKeyword: '',
    thumbnail: '',
    tags: '',
    references: '',
    order: 0,
    allowComments: true,
    slug: '',
    contents: [] as HandbookContentBlock[],
  });

  const handleAIGenerate = async () => {
    if (!formData.title) {
      toast.error('Vui lòng nhập tiêu đề trước');
      return;
    }

    if (!formData.categoryId) {
      toast.error('Vui lòng chọn danh mục trước');
      return;
    }

    setGenerating(true);
    try {
      const response = await handbookAPI.generateArticle(formData.categoryId, formData.title);
      
      if (response.success && response.data?.article) {
        const generated = response.data.article;
        setFormData({
          articleId: generated.articleId || formData.articleId,
          categoryId: generated.categoryId || formData.categoryId,
          title: generated.title || formData.title,
          description: generated.description || '',
          metaDescription: (generated as any).metaDescription || '',
          focusKeyword: (generated as any).focusKeyword || '',
          thumbnail: generated.thumbnail || '',
          tags: Array.isArray(generated.tags) ? generated.tags.join(', ') : '',
          references: Array.isArray(generated.references) ? generated.references.join('\n') : '',
          order: generated.order ?? 0,
          allowComments: generated.allowComments ?? true,
          slug: generated.slug || generated.articleId || '',
          contents: (Array.isArray(generated.contents) ? generated.contents : []) as HandbookContentBlock[],
        });
        toast.success('AI đã tạo nội dung thành công! Vui lòng kiểm tra và chỉnh sửa nếu cần.');
      } else {
        toast.error(response.message || 'AI generation thất bại');
      }
    } catch (error: any) {
      toast.error(error.message || 'Có lỗi xảy ra khi dùng AI');
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setLoading(true);
    try {
      const response = await handbookAPI.createArticle({
        articleId: formData.articleId,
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
        isPublished: false,
        engagement: {
          viewsCount: 0,
          likesCount: 0,
          commentsCount: 0,
          sharesCount: 0,
        },
      });
      
      if (response.success) {
        toast.success('Tạo bài viết thành công');
        onSuccess();
        onOpenChange(false);
        // Reset form
        setFormData({
          articleId: '',
          categoryId: '',
          title: '',
          description: '',
          metaDescription: '',
          focusKeyword: '',
          thumbnail: '',
          tags: '',
          references: '',
          order: 0,
          allowComments: true,
          slug: '',
          contents: [],
        });
      } else {
        toast.error(response.message || 'Tạo bài viết thất bại');
      }
    } catch (error: any) {
      toast.error(error.message || 'Có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <div className="flex items-center justify-between gap-4 pr-8">
              <div>
                <DialogTitle>Tạo bài viết mới</DialogTitle>
                <DialogDescription>
                  Thêm bài viết mới cho cẩm nang
                </DialogDescription>
              </div>
              <div className="flex flex-col items-end gap-1">
                <Button
                  type="button"
                  variant="outline"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleAIGenerate();
                  }}
                  disabled={false}
                  className="shrink-0"
                >
                  {generating ? (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                      Đang tạo...
                    </>
                  ) : (
                    <>
                      ✨ AI Generate
                    </>
                  )}
                </Button>
              </div>
            </div>
          </DialogHeader>
          
          <Tabs defaultValue="metadata" className="py-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="metadata">Thông tin</TabsTrigger>
              <TabsTrigger value="content">Nội dung</TabsTrigger>
            </TabsList>

            <TabsContent value="metadata" className="space-y-4 mt-4">
            <div className="grid gap-2">
              <Label htmlFor="articleId">Article ID *</Label>
              <Input
                id="articleId"
                value={formData.articleId}
                onChange={(e) => setFormData({ ...formData, articleId: e.target.value })}
                placeholder="vd: pregnancy-week-1"
                required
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
                placeholder="Tuần 1 thai kỳ: Những điều cần biết"
                required
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="description">Mô tả *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Tóm tắt nội dung bài viết..."
                rows={3}
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="metaDescription">Meta Description (SEO) *</Label>
              <Textarea
                id="metaDescription"
                value={formData.metaDescription}
                onChange={(e) => setFormData({ ...formData, metaDescription: e.target.value })}
                placeholder="Mô tả SEO 140-160 ký tự, có từ khóa chính..."
                rows={2}
                maxLength={160}
                required
              />
              <span className="text-xs text-muted-foreground">
                {formData.metaDescription.length}/160 ký tự
              </span>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="focusKeyword">Từ khóa chính (SEO)</Label>
              <Input
                id="focusKeyword"
                value={formData.focusKeyword}
                onChange={(e) => setFormData({ ...formData, focusKeyword: e.target.value })}
                placeholder="vd: thai kỳ tuần 1"
              />
              <span className="text-xs text-muted-foreground">
                Từ khóa sẽ được tối ưu trong nội dung
              </span>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="thumbnail">URL hình đại diện *</Label>
              <Input
                id="thumbnail"
                type="url"
                value={formData.thumbnail}
                onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
                placeholder="https://..."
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
                <Label htmlFor="slug">SEO Slug (tùy chọn)</Label>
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
              {loading ? 'Đang tạo...' : 'Tạo bài viết'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
