/**
 * Category Articles Mock Data
 */

import { CategoryArticle } from '@/types/category-detail';

export const mockCategoryArticles: CategoryArticle[] = [
  // Thai nhi theo tuần (id: 1)
  {
    id: '1-1',
    title: 'Thai nhi 4 tuần tuổi',
    description: 'Sự phát triển của thai nhi trong tuần thứ 4',
    thumbnail: 'https://picsum.photos/seed/thai-nhi-1/200',
    categoryId: '1',
  },
  {
    id: '1-2',
    title: 'Thai nhi 8 tuần tuổi',
    description: 'Sự phát triển của thai nhi trong tuần thứ 8',
    thumbnail: 'https://picsum.photos/seed/thai-nhi-2/200',
    categoryId: '1',
  },
  {
    id: '1-3',
    title: 'Thai nhi 12 tuần tuổi',
    description: 'Sự phát triển của thai nhi trong tuần thứ 12',
    thumbnail: 'https://picsum.photos/seed/thai-nhi-3/200',
    categoryId: '1',
  },

  // Thay đổi của mẹ (id: 5)
  {
    id: '5-1',
    title: 'Ngăn ngừa các chứng bệnh và sự khó chịu ở giai đoạn cuối thai kỳ',
    description: 'Ngăn ngừa các chứng bệnh và sự khó chịu ở giai đoạn cuối thai kỳ',
    thumbnail: 'https://picsum.photos/seed/thay-doi-1/200',
    categoryId: '5',
  },
  {
    id: '5-2',
    title: 'Thay đổi cơ thể trong 3 tháng đầu',
    description: 'Những thay đổi cơ thể mẹ bầu cần biết',
    thumbnail: 'https://picsum.photos/seed/thay-doi-2/200',
    categoryId: '5',
  },
  {
    id: '5-3',
    title: 'Thay đổi tâm lý trong thai kỳ',
    description: 'Cách đối phó với thay đổi tâm lý',
    thumbnail: 'https://picsum.photos/seed/thay-doi-3/200',
    categoryId: '5',
  },

  // Dinh dưỡng (id: 2)
  {
    id: '2-1',
    title: 'Chế độ ăn cho mẹ bầu 3 tháng đầu',
    description: 'Dinh dưỡng cần thiết cho giai đoạn đầu thai kỳ',
    thumbnail: 'https://picsum.photos/seed/dinh-duong-1/200',
    categoryId: '2',
  },
  {
    id: '2-2',
    title: 'Thực phẩm nên và không nên ăn',
    description: 'Danh sách thực phẩm an toàn cho mẹ bầu',
    thumbnail: 'https://picsum.photos/seed/dinh-duong-2/200',
    categoryId: '2',
  },
  {
    id: '2-3',
    title: 'Bổ sung vitamin và khoáng chất',
    description: 'Các loại vitamin cần thiết trong thai kỳ',
    thumbnail: 'https://picsum.photos/seed/dinh-duong-3/200',
    categoryId: '2',
  },

  // Khám thai (id: 6)
  {
    id: '6-1',
    title: 'Lịch khám thai định kỳ',
    description: 'Lịch trình khám thai theo từng giai đoạn',
    thumbnail: 'https://picsum.photos/seed/kham-thai-1/200',
    categoryId: '6',
  },
  {
    id: '6-2',
    title: 'Các xét nghiệm cần làm',
    description: 'Danh sách xét nghiệm quan trọng',
    thumbnail: 'https://picsum.photos/seed/kham-thai-2/200',
    categoryId: '6',
  },
  {
    id: '6-3',
    title: 'Siêu âm thai nhi',
    description: 'Các mốc siêu âm quan trọng',
    thumbnail: 'https://picsum.photos/seed/kham-thai-3/200',
    categoryId: '6',
  },

  // Sinh nở (id: 3)
  {
    id: '3-1',
    title: 'Chuẩn bị cho ngày sinh',
    description: 'Những điều cần chuẩn bị trước khi sinh',
    thumbnail: 'https://picsum.photos/seed/sinh-no-1/200',
    categoryId: '3',
  },
  {
    id: '3-2',
    title: 'Các dấu hiệu sắp sinh',
    description: 'Nhận biết dấu hiệu chuyển dạ',
    thumbnail: 'https://picsum.photos/seed/sinh-no-2/200',
    categoryId: '3',
  },
  {
    id: '3-3',
    title: 'Phương pháp sinh nở',
    description: 'Sinh thường và sinh mổ',
    thumbnail: 'https://picsum.photos/seed/sinh-no-3/200',
    categoryId: '3',
  },

  // Thai giáo (id: 7)
  {
    id: '7-1',
    title: 'Thai giáo bằng âm nhạc',
    description: 'Lợi ích của âm nhạc cho thai nhi',
    thumbnail: 'https://picsum.photos/seed/thai-giao-1/200',
    categoryId: '7',
  },
  {
    id: '7-2',
    title: 'Giao tiếp với bé trong bụng',
    description: 'Cách nói chuyện với thai nhi',
    thumbnail: 'https://picsum.photos/seed/thai-giao-2/200',
    categoryId: '7',
  },
  {
    id: '7-3',
    title: 'Thai giáo bằng đọc sách',
    description: 'Đọc sách cho bé nghe',
    thumbnail: 'https://picsum.photos/seed/thai-giao-3/200',
    categoryId: '7',
  },

  // Các vấn đề thường gặp (id: 4)
  {
    id: '4-1',
    title: 'Nghén và cách khắc phục',
    description: 'Giảm triệu chứng nghén hiệu quả',
    thumbnail: 'https://picsum.photos/seed/van-de-1/200',
    categoryId: '4',
  },
  {
    id: '4-2',
    title: 'Đau lưng khi mang thai',
    description: 'Cách giảm đau lưng cho mẹ bầu',
    thumbnail: 'https://picsum.photos/seed/van-de-2/200',
    categoryId: '4',
  },
  {
    id: '4-3',
    title: 'Phù chân và cách xử lý',
    description: 'Nguyên nhân và cách khắc phục phù chân',
    thumbnail: 'https://picsum.photos/seed/van-de-3/200',
    categoryId: '4',
  },
];

/**
 * Get articles by category ID
 */
export const getArticlesByCategoryId = (categoryId: string): CategoryArticle[] => {
  return mockCategoryArticles.filter((article) => article.categoryId === categoryId);
};

