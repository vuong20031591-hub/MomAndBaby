/**
 * Mock Data cho Community Posts
 */

import type { CommunityPost, PostAuthor } from '@/types/home';

/**
 * Mock authors
 */
const authors: PostAuthor[] = [
  {
    id: '1',
    name: 'Lorem Ipsum',
    avatar: require('@/assets/images/home/avatar-1.png'),
  },
  {
    id: '2',
    name: 'Trí Tuệ Việt Nam',
    avatar: require('@/assets/images/home/avatar-2.png'),
  },
];

/**
 * Mock community posts
 */
export const mockPosts: CommunityPost[] = [
  {
    id: '1',
    author: authors[0],
    timestamp: '25 tháng 11, 2023',
    content: 'Cẩm nang những điều cần biết khi mang thai\n\nCuộc sống phát triển, việc mang thai sinh nở vì thế mà được mọi người quan tâm nhiều hơn. Phải làm sao để có một thai kỳ tốt nhất là băn khoăn của không ít chị em. Hiểu được tâm lý đó, bài viết hôm nay MEDLATEC sẽ chia sẻ những điều cần biết khi mang thai, giúp các mẹ bầu có một thai kỳ an toàn, đón con yêu khỏe mạnh chào đời.',
    image: require('@/assets/images/home/post-image-1.png'),
    likes: 19,
    comments: 13,
    isLiked: true,
    commentsList: [
      {
        id: 'c1',
        author: {
          id: '3',
          name: 'Nguyễn Văn A',
          avatar: require('@/assets/images/home/avatar-comment.png'),
        },
        content: 'Bé đáng yêu quá',
        likes: 34,
        timestamp: '2 giờ trước',
      },
    ],
  },
  {
    id: '2',
    author: authors[1],
    timestamp: '25 tháng 11, 2023',
    content: 'Chụp ảnh bé 1 tuổi trong sinh nhật: Kỷ niệm 1 năm tuổi đáng nhớ của bé',
    image: require('@/assets/images/home/post-image-2.png'),
    likes: 19,
    comments: 13,
    isLiked: false,
    commentsList: [
      {
        id: 'c2',
        author: {
          id: '3',
          name: 'Nguyễn Văn A',
          avatar: require('@/assets/images/home/avatar-comment.png'),
        },
        content: 'Bé đáng yêu quá',
        likes: 34,
        timestamp: '2 giờ trước',
      },
      {
        id: 'c3',
        author: {
          id: '4',
          name: 'Trần Thị B',
          avatar: require('@/assets/images/home/avatar-comment.png'),
        },
        content: 'Chúc mừng sinh nhật bé!',
        likes: 12,
        timestamp: '1 giờ trước',
      },
    ],
  },
  {
    id: '3',
    author: authors[0],
    timestamp: '24 tháng 11, 2023',
    content: 'Những lưu ý quan trọng trong 3 tháng đầu thai kỳ',
    image: require('@/assets/images/home/post-image-3-361d9a.png'),
    likes: 45,
    comments: 28,
    isLiked: false,
  },
];

/**
 * Mock week data
 */
export const mockWeekData = [
  { weekNumber: 1, isCurrent: false },
  { weekNumber: 2, isCurrent: true, dateRange: '29 thg 9 - 5 thg 10' },
  { weekNumber: 3, isCurrent: false },
  { weekNumber: 4, isCurrent: false },
  { weekNumber: 5, isCurrent: false },
  { weekNumber: 6, isCurrent: false },
];

