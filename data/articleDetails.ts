/**
 * Article Details Data
 */

import { ArticleDetail } from '@/types/article-detail';

export const mockArticleDetails: Record<string, ArticleDetail> = {
  '5-1': {
    id: '5-1',
    title: 'Ngăn ngừa các chứng bệnh và sự khó chịu ở giai đoạn cuối thai kỳ',
    categoryId: '5',
    categoryTitle: 'Thay đổi của mẹ',
    contents: [
      {
        type: 'heading',
        content: '1. Tĩnh mạch chân căng phồng',
        level: 1,
      },
      {
        type: 'paragraph',
        content:
          'Tĩnh mạch chân căng phồng là tình trạng các tĩnh mạch ở chân bị giãn nở, nổi lên và có màu xanh tím. Đây là hiện tượng phổ biến ở phụ nữ mang thai, đặc biệt là trong giai đoạn cuối thai kỳ.',
      },
      {
        type: 'paragraph',
        content:
          'Để ngăn ngừa tình trạng này, mẹ bầu nên tránh đứng hoặc ngồi trong thời gian dài, thường xuyên nâng cao chân khi nghỉ ngơi.',
      },
      {
        type: 'image',
        content: 'https://picsum.photos/seed/article-5-1/800/400',
      },
      {
        type: 'heading',
        content: '2. Đau lưng và khó chịu',
        level: 1,
      },
      {
        type: 'paragraph',
        content:
          'Đau lưng là một trong những triệu chứng phổ biến nhất ở giai đoạn cuối thai kỳ. Khi thai nhi phát triển, trọng lượng tăng lên gây áp lực lên cột sống.',
      },
    ],
    tags: ['chân', 'tĩnh mạch chân', 'căng phồng', 'đau chân', 'thai phụ'],
    references: ['http://hellobacsi.com', 'https://www.benhvien108.vn'],
    likes: 19,
    comments: 13,
    isLiked: false,
  },
};

/**
 * Get article detail by ID
 */
export const getArticleDetailById = (articleId: string): ArticleDetail | null => {
  return mockArticleDetails[articleId] || null;
};

