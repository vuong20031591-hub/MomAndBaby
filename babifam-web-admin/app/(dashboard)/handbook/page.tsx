'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  RefreshCw, 
  Plus,
  BookOpen,
  FolderOpen,
  Edit,
  Trash2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { handbookAPI } from '@/lib/api';
import { toast } from 'sonner';
import { CreateCategoryDialog } from '@/components/dashboard/create-category-dialog';
import { EditCategoryDialog } from '@/components/dashboard/edit-category-dialog';
import { CreateArticleDialog } from '@/components/dashboard/create-article-dialog';
import { EditArticleDialog } from '@/components/dashboard/edit-article-dialog';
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
import type { HandbookCategory, HandbookArticle } from '@/types/models';

export default function HandbookPage() {
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<HandbookCategory[]>([]);
  const [articles, setArticles] = useState<HandbookArticle[]>([]);
  const [selectedCategory] = useState<string>('all');
  
  // Dialog states
  const [createCategoryOpen, setCreateCategoryOpen] = useState(false);
  const [editCategory, setEditCategory] = useState<HandbookCategory | null>(null);
  const [deleteCategory, setDeleteCategory] = useState<HandbookCategory | null>(null);
  const [createArticleOpen, setCreateArticleOpen] = useState(false);
  const [editArticle, setEditArticle] = useState<HandbookArticle | null>(null);
  const [deleteArticle, setDeleteArticle] = useState<HandbookArticle | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [categoriesRes, articlesRes] = await Promise.all([
        handbookAPI.getCategories(),
        handbookAPI.getArticles({
          page: 1,
          limit: 50,
          categoryId: selectedCategory !== 'all' ? selectedCategory : undefined,
        }),
      ]);

      if (categoriesRes.success && categoriesRes.data) {
        setCategories(categoriesRes.data.categories);
      }

      if (articlesRes.success && articlesRes.data) {
        setArticles(articlesRes.data.items || []);
      }
    } catch (error: any) {
      toast.error('Failed to load handbook data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedCategory]);

  const handleTogglePublish = async (article: HandbookArticle) => {
    try {
      const response = article.isPublished
        ? await handbookAPI.unpublishArticle(article._id)
        : await handbookAPI.publishArticle(article._id);

      if (response.success) {
        toast.success(`${article.isPublished ? 'Unpublish' : 'Publish'} thành công`);
        fetchData();
      }
    } catch (error: any) {
      toast.error(error.message || 'Thao tác thất bại');
    }
  };

  const handleDeleteCategory = async () => {
    if (!deleteCategory) return;
    
    try {
      const response = await handbookAPI.deleteCategory(deleteCategory._id);
      if (response.success) {
        toast.success('Xóa danh mục thành công');
        setDeleteCategory(null);
        fetchData();
      }
    } catch (error: any) {
      toast.error(error.message || 'Xóa danh mục thất bại');
    }
  };

  const handleDeleteArticle = async () => {
    if (!deleteArticle) return;
    
    try {
      const response = await handbookAPI.deleteArticle(deleteArticle._id);
      if (response.success) {
        toast.success('Xóa bài viết thành công');
        setDeleteArticle(null);
        fetchData();
      }
    } catch (error: any) {
      toast.error(error.message || 'Xóa bài viết thất bại');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Handbook Management</h1>
          <p className="text-muted-foreground mt-2">
            Quản lý nội dung cẩm nang
          </p>
        </div>
        <Button onClick={fetchData}>
          <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Làm mới
        </Button>
      </div>

      <Tabs defaultValue="articles" className="space-y-4">
        <TabsList>
          <TabsTrigger value="articles">
            <BookOpen className="h-4 w-4 mr-2" />
            Bài viết
          </TabsTrigger>
          <TabsTrigger value="categories">
            <FolderOpen className="h-4 w-4 mr-2" />
            Danh mục
          </TabsTrigger>
        </TabsList>

        <TabsContent value="articles" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Danh sách bài viết ({articles?.length || 0})</CardTitle>
                <Button onClick={() => setCreateArticleOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Tạo bài viết
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-24 w-full" />
                  ))}
                </div>
              ) : !articles || articles.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  Chưa có bài viết nào
                </div>
              ) : (
                <div className="space-y-4">
                  {articles.map((article) => (
                    <div key={article.articleId} className="border rounded-lg p-4 space-y-3">
                      <div className="flex items-start gap-4">
                        <img 
                          src={article.thumbnail} 
                          alt={article.title}
                          className="h-20 w-20 object-cover rounded"
                        />
                        <div className="flex-1">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="font-medium">{article.title}</h3>
                              <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                                {article.description}
                              </p>
                            </div>
                            <div className="flex gap-2">
                              {article.isPublished ? (
                                <Badge variant="default">Published</Badge>
                              ) : (
                                <Badge variant="secondary">Draft</Badge>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                            <span>👁️ {article.engagement.viewsCount}</span>
                            <span>❤️ {article.engagement.likesCount}</span>
                            <span>💬 {article.engagement.commentsCount}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2 border-t">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => setEditArticle(article)}
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          Sửa
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className={article.isPublished ? 'text-yellow-600' : 'text-green-600'}
                          onClick={() => handleTogglePublish(article)}
                        >
                          {article.isPublished ? (
                            <>
                              <EyeOff className="h-4 w-4 mr-1" />
                              Unpublish
                            </>
                          ) : (
                            <>
                              <Eye className="h-4 w-4 mr-1" />
                              Publish
                            </>
                          )}
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-red-600"
                          onClick={() => setDeleteArticle(article)}
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Xóa
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="categories" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Danh sách danh mục ({categories?.length || 0})</CardTitle>
                <Button onClick={() => setCreateCategoryOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Tạo danh mục
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-20 w-full" />
                  ))}
                </div>
              ) : !categories || categories.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  Chưa có danh mục nào
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {categories.map((category) => (
                    <Card key={category.categoryId}>
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <img 
                            src={category.image} 
                            alt={category.title}
                            className="h-16 w-16 object-cover rounded"
                          />
                          <div className="flex-1">
                            <h3 className="font-medium">{category.title}</h3>
                            <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                              {category.description}
                            </p>
                            <div className="mt-2 text-xs text-muted-foreground">
                              {category.articlesCount} bài viết
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t">
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => setEditCategory(category)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-red-600"
                            onClick={() => setDeleteCategory(category)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <CreateCategoryDialog 
        open={createCategoryOpen}
        onOpenChange={setCreateCategoryOpen}
        onSuccess={fetchData}
      />

      <EditCategoryDialog 
        category={editCategory}
        open={!!editCategory}
        onOpenChange={(open) => !open && setEditCategory(null)}
        onSuccess={fetchData}
      />

      <CreateArticleDialog 
        categories={categories}
        open={createArticleOpen}
        onOpenChange={setCreateArticleOpen}
        onSuccess={fetchData}
      />

      <EditArticleDialog 
        article={editArticle}
        categories={categories}
        open={!!editArticle}
        onOpenChange={(open) => !open && setEditArticle(null)}
        onSuccess={fetchData}
      />

      {/* Delete Confirmations */}
      <AlertDialog open={!!deleteCategory} onOpenChange={(open) => !open && setDeleteCategory(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa danh mục</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc muốn xóa danh mục &quot;{deleteCategory?.title}&quot;? 
              Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteCategory} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!deleteArticle} onOpenChange={(open) => !open && setDeleteArticle(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa bài viết</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc muốn xóa bài viết &quot;{deleteArticle?.title}&quot;? 
              Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteArticle} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
