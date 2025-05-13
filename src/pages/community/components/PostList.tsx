import React, { useState } from 'react';
import {
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  Send,
  Trash2,
  Clock,
  UserCheck,
  Facebook,
  Twitter,
  Instagram,
  Users // Import the Users icon
} from 'lucide-react';
import {
  likePost,
  sharePost,
  commentPost,
  savePost,
  deletePost,
  createPost,
  Post,
  LikeResponse,
  CommentResponse,
  SaveResponse,
  CreatePostRequest
} from '@/services/api';
import toast from 'react-hot-toast';

interface UserProfile {
  id: number;
  username: string;
  email?: string;
  nombre?: string;
  telefono?: string;
  profile_picture_url?: string;
  uid?: string;
}

interface PostListProps {
  posts: Post[];
  userData: UserProfile | null;
  setPosts: React.Dispatch<React.SetStateAction<Post[]>>;
}

const PostList: React.FC<PostListProps> = ({ posts, userData, setPosts }) => {
  const [commentInputs, setCommentInputs] = useState<{ [key: number]: string }>({});
  const [showComments, setShowComments] = useState<{ [key: number]: boolean }>({});
  const [deletingPostId, setDeletingPostId] = useState<number | null>(null);
  const [selectedPostIdForSharing, setSelectedPostIdForSharing] = useState<number | null>(null);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 60) {
      return `Hace ${diffMins} ${diffMins === 1 ? 'minuto' : 'minutos'}`;
    } else if (diffHours < 24) {
      return `Hace ${diffHours} ${diffHours === 1 ? 'hora' : 'horas'}`;
    } else if (diffDays < 7) {
      return `Hace ${diffDays} ${diffDays === 1 ? 'día' : 'días'}`;
    } else {
      return date.toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'short',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
      });
    }
  };

  const handleLikePost = async (postId: number) => {
    try {
      const updatedPostData: LikeResponse = await likePost(postId);
      setPosts((currentPosts) =>
        currentPosts.map((post) =>
          post.id === postId
            ? { ...post, likes: updatedPostData.likes, liked_by_user: updatedPostData.liked_by_user }
            : post
        )
      );
    } catch (error) {
      console.error('Error like:', error);
      toast.error('No se pudo procesar tu reacción');
    }
  };

  const handleSharePost = (postId: number) => {
    setSelectedPostIdForSharing(postId);
  };

  const handleShareOnPlatform = async (postId: number, platform: string) => {
    setSelectedPostIdForSharing(null); // Close the options
    try {
      const postToShare = posts.find((post) => post.id === postId);
      if (!postToShare) {
        toast.error('Publicación original no encontrada');
        return;
      }
      const contentToPost = postToShare.content;

      // Construct the PostDetail URL
      const postDetailURL = `${window.location.origin}/dashboard/community/post/${postId}`;
      const encodedContent = encodeURIComponent(contentToPost);
      const encodedPostDetailURL = encodeURIComponent(postDetailURL);

      if (platform === 'post') {
        const newSharedPost = await createPost({
          content: contentToPost,
          group_id: postToShare.group?.id || undefined,
          shared_from: postId,
        } as CreatePostRequest);
        setPosts((currentPosts) => [newSharedPost, ...currentPosts]);
        toast.success('Publicación compartida en la comunidad');
      } else if (platform === 'native') {
        // Use the native share API
        if (navigator.share) {
          navigator.share({
            title: 'Mira esta publicación',
            text: contentToPost,
            url: postDetailURL,
          }).then(() => {
            console.log('Shared successfully');
          }).catch((error) => {
            console.error('Error sharing:', error);
            toast.error('No se pudo compartir');
          });
        } else {
          toast.error('Compartir no es compatible en este navegador');
        }
      }
       else {
        let shareURL = '';

        switch (platform) {
          case 'whatsapp':
            shareURL = `https://wa.me/?text=${encodedContent}%20Leer%20más%20aquí:%20${encodedPostDetailURL}`;
            break;
          case 'facebook':
            shareURL = `https://www.facebook.com/sharer/sharer.php?u=${encodedPostDetailURL}`;
            break;
          case 'twitter':
            shareURL = `https://twitter.com/intent/tweet?text=${encodedContent}%20${encodedPostDetailURL}`;
            break;
          case 'instagram':
            shareURL = postDetailURL;
            toast.info('Copia este enlace y compártelo en Instagram manualmente.', { duration: 5000 });
            break;
          // Add more platforms as needed
          default:
            toast.error('Plataforma no soportada');
            return;
        }
        if(shareURL !== ''){
             window.open(shareURL, '_blank');
        }
       
      }
    } catch (error) {
      console.error(`Error sharing on ${platform}:`, error);
      toast.error(`No se pudo compartir en ${platform}`);
    }
  };

  const handleCommentPost = async (postId: number) => {
    const commentContent = commentInputs[postId] || '';
    if (!commentContent.trim() || !userData) return;
    try {
      const newCommentData: CommentResponse = await commentPost(postId, commentContent);
      setPosts((currentPosts) =>
        currentPosts.map((post) =>
          post.id === postId
            ? { 
                ...post, 
                comments: [...(post.comments || []), newCommentData], 
                comments_count: post.comments_count !== undefined ? post.comments_count + 1 : 1 
              }
            : post
        )
      );
      setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
      toast.success('Comentario añadido');
    } catch (error) {
      console.error('Error comment:', error);
      toast.error('No se pudo añadir tu comentario');
    }
  };

  const handleCommentInputChange = (postId: number, value: string) => {
    setCommentInputs((prev) => ({ ...prev, [postId]: value }));
  };

  const toggleComments = (postId: number) => {
    setShowComments((prev) => ({ ...prev, [postId]: !prev[postId] }));
  };

  const handleSavePost = async (postId: number) => {
    try {
      const updatedPostData: SaveResponse = await savePost(postId);
      setPosts((currentPosts) =>
        currentPosts.map((post) =>
          post.id === postId ? { ...post, is_saved: updatedPostData.is_saved } : post
        )
      );
      toast.success(updatedPostData.is_saved ? 'Publicación guardada' : 'Guardado eliminado');
    } catch (error) {
      console.error('Error save:', error);
      toast.error('No se pudo procesar la acción');
    }
  };

  const handleDeletePost = async (postId: number) => {
    if (!window.confirm('¿Estás seguro de eliminar esta publicación? Esta acción no se puede deshacer.')) return;
    setDeletingPostId(postId);
    try {
      await deletePost(postId);
      setPosts((currentPosts) => currentPosts.filter((post) => post.id !== postId));
      toast.success('Publicación eliminada');
    } catch (error: any) {
      console.error('Error eliminando post:', error);
      toast.error(error.message || 'No se pudo eliminar la publicación');
    } finally {
      setDeletingPostId(null);
    }
  };

  // Función para renderizar el avatar consistentemente
  const renderAvatar = (username: string | undefined, customClass: string = 'w-10 h-10') => {
    return (
      <div className={`${customClass} rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold flex-shrink-0`}>
        {username?.[0]?.toUpperCase() || '?'}
      </div>
    );
  };

  // Verificar si posts existe y tiene elementos
  if (!posts || posts.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-md p-8 text-center border border-blue-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
            <MessageCircle className="w-8 h-8 text-blue-500" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800 mb-1">No hay publicaciones todavía</h3>
            <p className="text-gray-500 text-sm">Sé el primero en compartir tus pensamientos con la comunidad.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {posts.map((post) => {
        if (!post) return null;
        
        // Asegurar que post.comments siempre sea un array
        const comments = post.comments || [];
        const commentsCount = post.comments_count || 0;
        
        return (
          <div key={post.id} className="bg-white rounded-xl shadow-md border border-blue-50 p-5 space-y-4 relative transition-all hover:shadow-lg">
            {String(post.author?.id) === String(userData?.uid) && (
              <button
                onClick={() => handleDeletePost(post.id)}
                className="absolute top-3 right-3 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                title="Eliminar publicación"
                disabled={deletingPostId === post.id}
              >
                {deletingPostId === post.id ? (
                  <div className="w-5 h-5 flex items-center justify-center">
                    <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : (
                  <Trash2 className="w-5 h-5" />
                )}
              </button>
            )}
            <div className="flex items-start gap-3 pr-6">
              {renderAvatar(post.author?.username)}
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold text-gray-800">{post.author?.username || 'Usuario Anónimo'}</h3>
                  {post.shared_from ? (
                    (() => {
                      const originalPost = posts.find((p) => p.id === post.shared_from);
                      const originalAuthorName = originalPost?.author?.username || 'alguien';
                      return (
                        <span className="text-sm text-gray-500 flex items-center gap-1">
                          <Share2 className="w-3 h-3" />
                          compartió de <span className="font-medium text-blue-600">{originalAuthorName}</span>
                        </span>
                      );
                    })()
                  ) : (
                    post.group && (
                      <span className="text-xs px-3 py-1 bg-blue-50 text-blue-600 rounded-full font-medium flex items-center gap-1">
                        <UserCheck className="w-3 h-3" />
                        {post.group.name}
                      </span>
                    )
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatDate(post.created_at)}
                </p>
              </div>
              <button
                className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                onClick={() => handleSavePost(post.id)}
                title={post.is_saved ? 'Quitar guardado' : 'Guardar para más tarde'}
              >
                <Bookmark className={`w-5 h-5 ${post.is_saved ? 'text-blue-600 fill-current' : ''}`} />
              </button>
            </div>
            <div className="bg-blue-50 bg-opacity-50 rounded-xl p-4">
              <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">{post.content}</p>
            </div>
            <div className="flex items-center justify-between gap-4 pt-2">
              <div className="flex items-center gap-6">
                <button
                  className={`flex items-center gap-2 ${post.liked_by_user ? 'text-red-500' : 'text-gray-500 hover:text-red-500'} transition-colors group`}
                  onClick={() => handleLikePost(post.id)}
                >
                  <Heart className={`w-5 h-5 ${post.liked_by_user ? 'fill-current' : 'group-hover:fill-current'}`} />
                  <span className="text-sm font-medium">{post.likes > 0 ? post.likes : ''}</span>
                </button>
                <button
                  className={`flex items-center gap-2 ${showComments[post.id] ? 'text-blue-600' : 'text-gray-500 hover:text-blue-600'} transition-colors`}
                  onClick={() => toggleComments(post.id)}
                >
                  <MessageCircle className="w-5 h-5" />
                  <span className="text-sm font-medium">{commentsCount > 0 ? commentsCount : ''}</span>
                </button>
              </div>
              <button
                className="flex items-center gap-2 text-gray-500 hover:text-green-600 transition-colors disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:text-gray-500"
                onClick={() => handleSharePost(post.id)}
                disabled={post.author?.id === userData?.id}
                title={
                  post.author?.id === userData?.id
                    ? 'No puedes compartir tus publicaciones'
                    : 'Compartir esta publicación'
                }
              >
                <Share2 className="w-5 h-5" />
              </button>
            </div>
            {showComments[post.id] && (
              <div className="pt-4 space-y-4 border-t border-blue-50">
                <h4 className="font-medium text-blue-800 text-sm">Comentarios</h4>
                {comments.length > 0 ? (
                  <div className="space-y-3">
                    {comments.map((comment) => {
                      if (!comment) return null;
                      return (
                        <div key={comment.id} className="flex items-start gap-3 bg-gray-50 rounded-lg p-3 transition-shadow hover:shadow-sm">
                          {renderAvatar(comment.author?.username, 'w-8 h-8 text-sm')}
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-gray-800 text-sm">{comment.author?.username || 'Anónimo'}</p>
                              <span className="text-xs text-gray-500">{formatDate(comment.created_at)}</span>
                            </div>
                            <p className="text-gray-700 text-sm mt-1 whitespace-pre-wrap">{comment.content}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="bg-gray-50 rounded-lg p-4 text-center">
                    <p className="text-sm text-gray-500">Sé el primero en comentar esta publicación.</p>
                  </div>
                )}
                <div className="flex items-center gap-3 mt-3 bg-blue-50 rounded-lg p-2">
                  {renderAvatar(userData?.username, 'w-8 h-8 text-sm')}
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      placeholder="Escribe tu comentario..."
                      className="w-full bg-white rounded-full px-4 py-2 pr-12 border border-blue-100 text-sm focus:ring-2 focus:ring-blue-400 focus:border-blue-300 outline-none transition-shadow"
                      value={commentInputs[post.id] || ''}
                      onChange={(e) => handleCommentInputChange(post.id, e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleCommentPost(post.id)}
                    />
                    <button
                      className="absolute right-1 top-1/2 -translate-y-1/2 p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:bg-blue-400 transition-colors"
                      onClick={() => handleCommentPost(post.id)}
                      disabled={!commentInputs[post.id]?.trim()}
                      title="Enviar comentario"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
      {selectedPostIdForSharing && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 px-6 pt-6">Compartir en:</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-6">
              <button
                className="flex flex-col items-center justify-center p-3 rounded-lg hover:bg-blue-50 transition-colors text-blue-600"
                onClick={() => handleShareOnPlatform(selectedPostIdForSharing, 'post')}
              >
                <Users className="w-6 h-6 mb-1" />
                Comunidad
              </button>
              <button
                className="flex flex-col items-center justify-center p-3 rounded-lg hover:bg-green-50 transition-colors text-green-600"
                onClick={() => handleShareOnPlatform(selectedPostIdForSharing, 'whatsapp')}
              >
                <svg className="w-6 h-6 mb-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm.001 22.358c-1.733 0-3.373-.44-4.816-1.21l-5.476 1.437 1.462-5.328a10.334 10.334 0 01-1.313-5.058C1.858 6.516 6.374 2 12.001 2c2.734 0 5.305 1.064 7.234 2.995 1.93 1.93 2.994 4.5 2.993 7.235-.001 5.628-4.581 10.128-10.228 10.128z" fill="none" stroke="currentColor"/>
                </svg>
                WhatsApp
              </button>
              <button
                className="flex flex-col items-center justify-center p-3 rounded-lg hover:bg-blue-50 transition-colors text-blue-600"
                onClick={() => handleShareOnPlatform(selectedPostIdForSharing, 'facebook')}
              >
                <Facebook className="w-6 h-6 mb-1" />
                Facebook
              </button>
              <button
                className="flex flex-col items-center justify-center p-3 rounded-lg hover:bg-sky-50 transition-colors text-sky-500"
                onClick={() => handleShareOnPlatform(selectedPostIdForSharing, 'twitter')}
              >
                <Twitter className="w-6 h-6 mb-1" />
                Twitter
              </button>
              <button
                className="flex flex-col items-center justify-center p-3 rounded-lg hover:bg-pink-50 transition-colors text-pink-500"
                onClick={() => handleShareOnPlatform(selectedPostIdForSharing, 'instagram')}
              >
                <Instagram className="w-6 h-6 mb-1" />
                Instagram
              </button>
              {navigator.share && (
                <button
                  className="flex flex-col items-center justify-center p-3 rounded-lg hover:bg-gray-50 transition-colors text-gray-600"
                  onClick={() => handleShareOnPlatform(selectedPostIdForSharing, 'native')}
                >
                  <Share2 className="w-6 h-6 mb-1" />
                  Compartir
                </button>
              )}
            </div>
            <div className="text-center mt-4 px-6 pb-6">
              <button
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg py-2 px-4 transition-colors"
                onClick={() => setSelectedPostIdForSharing(null)}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PostList;