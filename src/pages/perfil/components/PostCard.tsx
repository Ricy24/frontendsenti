import React from 'react';
import { motion } from 'framer-motion';
import { Share2, ThumbsUp, MessageSquare, Bookmark, Users, UserIcon } from 'lucide-react';
import { UserPost, SavedPost } from '../types/profile';

interface PostCardProps {
  post: UserPost | SavedPost;
  type: 'created' | 'shared' | 'liked' | 'saved';
  isOwnProfile: boolean;
  onSharePost: (postId: number) => void;
  onUnsavePost?: (postId: number) => void;
  profileNombre?: string;
}

const PostCard: React.FC<PostCardProps> = ({ post, type, isOwnProfile, onSharePost, onUnsavePost, profileNombre }) => {
  const isSaved = type === 'saved';
  const savedPost = isSaved ? (post as SavedPost) : null;
  const userPost = !isSaved ? (post as UserPost) : null;

  const postId = post.id;
  const content = post.content_excerpt;
  const createdAt = post.created_at;
  const likes = 'likes' in post ? post.likes : 0;
  const commentsCount = userPost?.comments_count ?? 0;
  const groupName = post.group_name;
  const authorName = isSaved
    ? savedPost?.author_username
    : userPost?.type === 'shared'
    ? userPost.original_author
    : userPost?.author_name ?? profileNombre;

  let headerIcon = <UserIcon className="w-4 h-4 text-gray-600" />;
  let headerText = authorName || 'Usuario';
  let headerColor = 'text-gray-600';

  if (type === 'shared') {
    headerIcon = <UserIcon className="w-4 h-4 text-indigo-600" />;
    headerText = `Compartido de ${userPost?.original_author}`;
    headerColor = 'text-indigo-600';
  } else if (type === 'liked') {
    headerIcon = <UserIcon className="w-4 h-4 text-pink-600" />;
    headerText = `De ${userPost?.author_name}`;
    headerColor = 'text-pink-600';
  } else if (isSaved) {
    headerIcon = <UserIcon className="w-4 h-4 text-blue-600" />;
    headerText = savedPost?.author_username ?? 'Desconocido';
    headerColor = 'text-blue-600';
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gray-50 rounded-xl p-4 border border-gray-100 hover:shadow-sm transition-shadow duration-200"
    >
      <div className="flex justify-between items-start">
        <div className="flex-grow mr-2 overflow-hidden">
          <div className={`flex items-center gap-2 mb-2 text-sm font-medium ${headerColor}`}>
            <span className="truncate">{headerIcon} {headerText}</span>
          </div>
          <p className="text-gray-800 text-sm mb-2">{content}</p>
          <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <ThumbsUp className={`w-3.5 h-3.5 ${type === 'liked' ? 'text-pink-500' : ''}`} /> {likes}
            </span>
            {!isSaved && (
              <span className="flex items-center gap-1">
                <MessageSquare className="w-3.5 h-3.5" /> {commentsCount}
              </span>
            )}
            {groupName && (
              <span className="flex items-center gap-1 truncate">
                <Users className="w-3.5 h-3.5" /> {groupName}
              </span>
            )}
            <span>{new Date(createdAt).toLocaleDateString('es-ES', { year: '2-digit', month: '2-digit', day: '2-digit' })}</span>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-center flex-shrink-0">
          <button
            onClick={() => onSharePost(postId)}
            className="p-1.5 text-indigo-600 hover:bg-indigo-100 rounded-full transition-colors"
            title="Compartir"
          >
            <Share2 className="w-4 h-4" />
          </button>
          {isOwnProfile && isSaved && onUnsavePost && (
            <button
              onClick={() => onUnsavePost(postId)}
              className="p-1.5 text-red-600 hover:bg-red-100 rounded-full transition-colors mt-1 sm:mt-0 sm:ml-1"
              title="Quitar de guardados"
            >
              <Bookmark className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default PostCard;