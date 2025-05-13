// src/pages/PostDetail.tsx (Ejemplo Básico)
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, MessageCircle, Send, Bookmark } from 'lucide-react';
import { getPostById, likePost, commentPost, savePost } from '../services/api'; // Necesitas crear getPostById
import toast from 'react-hot-toast';
import { useUser } from '../context/UserContext'; // Import UserContext

// Reutiliza o define interfaces si es necesario
interface Post {
  id: number;
  author: { id: number; username: string } | null;
  content: string;
  created_at: string;
  likes: number;
  liked_by_user: boolean;
  comments_count: number;
  comments: CommentData[]; // Usa tu interfaz CommentData
  group?: { id: number, name: string } | null; // Asume que la API devuelve info del grupo
  is_saved?: boolean;
}

interface CommentData { // Asume que tienes esta interfaz
  id: number;
  author: { id: number; username: string };
  content: string;
  created_at: string;
}


const PostDetail: React.FC = () => {
  const { postId } = useParams<{ postId: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newComment, setNewComment] = useState('');
  const { userData } = useUser(); // Use UserContext

  useEffect(() => {
    const fetchPost = async () => {
      if (!postId) {
        setError('ID de post inválido');
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        // --- ¡NECESITAS CREAR ESTA FUNCIÓN EN api.ts! ---
        const postData = await getPostById(postId);
        // --------------------------------------------------
        setPost(postData);
      } catch (err: any) {
        console.error("Error fetching post:", err);
        setError(err?.response?.data?.error || err.message || 'No se pudo cargar el post.');
        toast.error('Error al cargar el post.');
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [postId]);

  // --- Handlers (adaptar de Community.tsx o Profile.tsx) ---
  const handleLike = async () => {
    if (!userData) {
      toast.error('Debes iniciar sesión para dar me gusta.');
      return;
    }
    if (!post) return;
    try {
      const updated = await likePost(post.id);
      setPost(prev => prev ? { ...prev, likes: updated.likes, liked_by_user: updated.liked_by_user } : null);
    } catch (error) {
       console.error("Error liking post:", error);
       toast.error('Error al procesar el like.');
    }
  };

   const handleSave = async () => {
    if (!userData) {
      toast.error('Debes iniciar sesión para guardar.');
      return;
    }
    if (!post) return;
    try {
      const updated = await savePost(post.id);
      setPost(prev => prev ? { ...prev, is_saved: updated.is_saved } : null);
      toast.success(updated.is_saved ? 'Post guardado' : 'Post eliminado de guardados');
    } catch (error) {
       console.error("Error saving post:", error);
       toast.error('Error al guardar/quitar post.');
    }
  };

  const handleAddComment = async () => {
     if (!userData) {
        toast.error('Debes iniciar sesión para comentar.');
        return;
    }
    if (!post || !newComment.trim()) return;
    try {
      const addedComment = await commentPost(post.id, newComment);
      setPost(prev => prev ? {
          ...prev,
          comments: [...prev.comments, addedComment],
          comments_count: addedComment.post_comments_count // Asume que la API devuelve el nuevo count
      } : null);
      setNewComment('');
      toast.success('Comentario añadido');
    } catch (error) {
      console.error("Error adding comment:", error);
      toast.error('Error al añadir comentario.');
    }
  };


  // --- Renderizado ---
  if (loading) return <div className="p-6 text-center">Cargando post...</div>;
  if (error) return <div className="p-6 text-center text-red-500">{error}</div>;
  if (!post) return <div className="p-6 text-center">Post no encontrado.</div>;

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto">
       <button onClick={() => navigate(-1)} className="mb-4 flex items-center gap-2 text-indigo-600 hover:underline">
           <ArrowLeft size={18} /> Volver
       </button>

      <div className="bg-white rounded-xl shadow p-4 sm:p-6 space-y-4">
        {/* Información del Autor y Grupo */}
        <div className="flex items-center gap-3">
           <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center font-medium">
               {post.author?.username?.[0]?.toUpperCase() || 'A'}
            </div>
            <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-medium">{post.author?.username || 'Anónimo'}</h3>
                    {post.group && (
                         <span className="text-xs px-2 py-1 bg-purple-100 text-purple-600 rounded-full">
                            Grupo: {post.group.name}
                        </span>
                    )}
                </div>
                <p className="text-sm text-gray-500">{new Date(post.created_at).toLocaleString()}</p>
            </div>
             <button
                  className="p-2 hover:bg-gray-100 rounded-full"
                  onClick={handleSave} // Reutilizar handler
                >
                  <Bookmark className={`w-5 h-5 ${post.is_saved ? 'text-blue-500 fill-current' : 'text-gray-600'}`} />
              </button>
        </div>

        {/* Contenido del Post */}
        <p className="text-gray-800 whitespace-pre-wrap">{post.content}</p> {/* Mantener saltos de línea */}

        {/* Acciones (Like, Comments Count) */}
        <div className="flex items-center gap-4 pt-4 border-t">
           <button
                className="flex items-center gap-1.5 text-gray-600 hover:text-red-500 transition-colors"
                onClick={handleLike}
            >
                <Heart size={20} className={`${post.liked_by_user ? 'text-red-500 fill-current' : ''}`} />
                <span className="text-sm font-medium">{post.likes}</span>
            </button>
             <div className="flex items-center gap-1.5 text-gray-600">
                <MessageCircle size={20} />
                <span className="text-sm font-medium">{post.comments_count}</span>
             </div>
        </div>

        {/* Sección de Comentarios */}
        <div className="pt-4 border-t">
            <h4 className="font-semibold mb-3">Comentarios</h4>
            {/* Input para nuevo comentario */}
            <div className="flex gap-2 mb-4">
               <input
                   type="text"
                   placeholder="Escribe un comentario..."
                   value={newComment}
                   onChange={(e) => setNewComment(e.target.value)}
                   className="flex-1 bg-gray-100 rounded-full px-4 py-2 border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
               />
               <button
                   onClick={handleAddComment}
                   disabled={!newComment.trim()}
                   className="p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 disabled:opacity-50"
                >
                   <Send size={18} />
               </button>
            </div>

            {/* Lista de comentarios existentes */}
            <div className="space-y-3">
                {post.comments && post.comments.length > 0 ? (
                    post.comments.map((comment) => (
                        <div key={comment.id} className="flex gap-2 text-sm">
                            <div className="w-8 h-8 rounded-full bg-gray-300 text-gray-600 flex items-center justify-center font-medium flex-shrink-0">
                               {comment.author?.username?.[0]?.toUpperCase() || 'A'}
                            </div>
                            <div className="bg-gray-100 rounded-lg p-2 flex-1">
                                <span className="font-medium mr-1">{comment.author?.username || 'Anónimo'}</span>
                                <span>{comment.content}</span>
                                <p className="text-xs text-gray-500 mt-1">{new Date(comment.created_at).toLocaleString()}</p>
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="text-sm text-gray-500 text-center">Sé el primero en comentar.</p>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default PostDetail;