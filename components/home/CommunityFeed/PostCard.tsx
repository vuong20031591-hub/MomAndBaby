/**
 * Post Card Component
 * Card hiển thị một bài viết trong community feed
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { PostHeader } from './PostHeader';
import { PostContent } from './PostContent';
import { PostActions } from './PostActions';
import { InlineCommentSection } from './InlineCommentSection';
import { HomeColors, CommunityFeed, Shadows } from '@/constants/home';
import type { CommunityPost } from '@/types/home';

interface PostCardProps {
  post: CommunityPost;
  onLike: (postId: string) => void;
  onComment: (postId: string) => void;
  onShare: (postId: string) => void;
  onMore: (postId: string) => void;
}

export const PostCard: React.FC<PostCardProps> = ({
  post,
  onLike,
  onComment,
  onShare,
  onMore,
}) => {
  return (
    <View style={styles.container}>
      <PostHeader
        author={post.author}
        timestamp={post.timestamp}
        onMorePress={() => onMore(post.id)}
      />

      <PostContent content={post.content} image={post.image} images={post.images} />

      <PostActions
        likes={post.likes}
        comments={post.comments}
        isLiked={post.isLiked}
        onLikePress={() => onLike(post.id)}
        onCommentPress={() => onComment(post.id)}
        onSharePress={() => onShare(post.id)}
      />

      {post.showComments && (
        <InlineCommentSection postId={post.id} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: HomeColors.white,
    marginBottom: CommunityFeed.cardSpacing,
    ...Shadows.small,
  },
});

