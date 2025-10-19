// User Models
export interface User {
  id: string;
  phone: string;
  name: string;
  email?: string;
  role: 'pregnant' | 'family';
  avatar?: string;
  bio?: string;
  isVerified: boolean;
  isActive: boolean;
  socialProvider?: 'google' | 'apple' | null;
  pregnancyInfo?: {
    dueDate?: string;
    currentWeek?: number;
    daysRemaining?: number;
  };
  stats: {
    postsCount: number;
    followersCount: number;
    followingCount: number;
  };
  createdAt: string;
  updatedAt: string;
}

// Post Models
export interface Post {
  id: string;
  authorId: string;
  author?: User;
  content: string;
  images: string[];
  visibility: 'public' | 'family' | 'private';
  allowComments: boolean;
  tags: string[];
  category: string;
  engagement: {
    likesCount: number;
    commentsCount: number;
    sharesCount: number;
    bookmarksCount: number;
    viewsCount: number;
  };
  isActive: boolean;
  isReported: boolean;
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
  editedAt?: string;
}

// Comment Models
export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  author?: User;
  content: string;
  parentCommentId?: string;
  likesCount: number;
  repliesCount: number;
  isActive: boolean;
  isEdited: boolean;
  createdAt: string;
  updatedAt: string;
}

// Report Models
export interface PostReport {
  id: string;
  postId: string;
  post?: Post;
  reportedBy: string;
  reporter?: User;
  reason: 'spam' | 'inappropriate' | 'harassment' | 'misinformation' | 'other';
  details: string;
  status: 'pending' | 'reviewing' | 'resolved' | 'dismissed';
  reviewedBy?: string;
  reviewer?: User;
  reviewedAt?: string;
  reviewNotes?: string;
  action: 'none' | 'warning' | 'content_removed' | 'user_suspended';
  createdAt: string;
  updatedAt: string;
}

// Handbook Models
export interface HandbookCategory {
  _id: string;
  categoryId: string;
  title: string;
  description: string;
  image: string;
  order: number;
  isActive: boolean;
  articlesCount: number;
}

export interface HandbookArticle {
  _id: string;
  articleId: string;
  categoryId: string;
  title: string;
  description: string;
  metaDescription?: string;
  focusKeyword?: string;
  thumbnail: string;
  contents: ContentBlock[];
  tags: string[];
  references?: string[];
  order: number;
  allowComments: boolean;
  slug: string;
  engagement: {
    likesCount: number;
    commentsCount: number;
    sharesCount: number;
    viewsCount: number;
  };
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ContentBlock {
  type: 'heading' | 'paragraph' | 'image' | 'list' | 'quote';
  content: string;
  level?: 1 | 2 | 3;
}

// Notification Models
export interface Notification {
  id: string;
  recipientId: string;
  senderId: string;
  sender?: User;
  type: 'like' | 'comment' | 'share' | 'follow' | 'family_request' | 'family_accepted' | 'family_rejected';
  targetType?: string;
  targetId?: string;
  content: string;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

// Relationship Models
export interface Relationship {
  id: string;
  motherId: string;
  mother?: User;
  familyId: string;
  family?: User;
  relationType: 'husband' | 'parent' | 'sibling' | 'other';
  status: 'pending' | 'accepted' | 'rejected';
  requestedAt: string;
  respondedAt?: string;
}
