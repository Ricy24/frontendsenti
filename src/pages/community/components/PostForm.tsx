import React, { useState } from 'react';
import { Send, Users, Smile } from 'lucide-react';
import { createPost, Post, GroupData, CreatePostRequest } from '@/services/api';
import toast from 'react-hot-toast';
import EmojiPicker from 'emoji-picker-react';

interface UserProfile {
  id: number;
  username: string;
  email?: string;
  nombre?: string;
  telefono?: string;
  profile_picture_url?: string;
  uid?: string;
}

interface PostFormProps {
  userData: UserProfile | null;
  groups: GroupData[];
  setPosts: React.Dispatch<React.SetStateAction<Post[]>>;
}

const PostForm: React.FC<PostFormProps> = ({ userData, groups, setPosts }) => {
  const [newPostContent, setNewPostContent] = useState<string>('');
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState<boolean>(false);

  const handleCreatePost = async () => {
    if (!newPostContent.trim() || !userData) return;
    try {
      const postData: CreatePostRequest = {
        content: newPostContent,
        group_id: selectedGroupId || undefined,
      };
      const newPost = await createPost(postData);
      setPosts((currentPosts) => [newPost, ...currentPosts]);
      setNewPostContent('');
      setSelectedGroupId(null);
      setIsExpanded(false);
      setShowEmojiPicker(false);
      toast.success('Publicación compartida con éxito');
    } catch (error) {
      console.error('Error al crear publicación:', error);
      toast.error('No se pudo compartir tu publicación');
    }
  };

  const handleTextareaFocus = () => {
    setIsExpanded(true);
  };

  const handleEmojiClick = (emojiData: { emoji: string }) => {
    setNewPostContent(prev => prev + emojiData.emoji);
    setShowEmojiPicker(false);
  };

  // Determinar avatar - usar iniciales
  const renderAvatar = () => {
    return (
      <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold text-lg flex-shrink-0 shadow-sm">
        {userData?.username?.[0]?.toUpperCase() || 'U'}
      </div>
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-4 md:p-6 transition-all duration-200 border border-blue-50 hover:border-blue-100">
      <div className="flex items-start gap-3">
        {renderAvatar()}
        
        <div className="flex-1 space-y-3">
          <div 
            className={`bg-gray-50 rounded-2xl border border-blue-100 transition-all duration-300 ${isExpanded ? 'shadow-inner' : 'hover:shadow-sm'}`}
          >
            <textarea
              placeholder={`¿Qué reflexiones quieres compartir hoy, ${userData?.username || 'amigo/a'}?`}
              className="w-full bg-transparent rounded-2xl px-4 py-3 focus:ring-1 focus:ring-blue-400 focus:border-blue-300 outline-none resize-none transition text-gray-700"
              rows={isExpanded ? 4 : 2}
              value={newPostContent}
              onChange={(e) => setNewPostContent(e.target.value)}
              onFocus={handleTextareaFocus}
            />
          </div>

          {(isExpanded || newPostContent) && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 animate-fade-in">
              <div className="flex-grow relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Users className="h-4 w-4 text-blue-500" />
                </div>
                
                <select
                  className="w-full bg-gray-50 rounded-lg pl-9 pr-3 py-2 border border-blue-100 text-sm focus:ring-1 focus:ring-blue-400 focus:border-blue-300 outline-none text-gray-700 appearance-none cursor-pointer"
                  value={selectedGroupId || ''}
                  onChange={(e) => setSelectedGroupId(e.target.value ? Number(e.target.value) : null)}
                >
                  <option value="">Compartir con todos</option>
                  {groups.filter((g) => g.is_member).map((group) => (
                    <option key={group.id} value={group.id}>{group.name}</option>
                  ))}
                </select>
              </div>
              
              <div className="flex items-center gap-2">
                <div className="relative">
                  <button
                    type="button"
                    className="p-2 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors flex-shrink-0"
                    title="Añadir emoji"
                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  >
                    <Smile className="w-5 h-5" />
                  </button>
                  
                  {showEmojiPicker && (
                    <div className="absolute bottom-12 right-0 z-10">
                      <EmojiPicker onEmojiClick={handleEmojiClick} />
                    </div>
                  )}
                </div>
                
                <button
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:bg-gray-400 transition flex items-center gap-2 font-medium shadow-sm"
                  onClick={handleCreatePost}
                  disabled={!newPostContent.trim()}
                >
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">Compartir</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PostForm;