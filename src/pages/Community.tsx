// Community.tsx
import React, { useState, useEffect } from 'react';
import {
  Users, MessageCircle, Heart, Share2,
  BookOpen, Send, Search, Filter,
  UserPlus, Star, Award, Bookmark,
  Book, FileText, Calendar, User,
  Trash2
} from 'lucide-react';
import {
  getPosts, createPost, likePost, commentPost, savePost,
  getGroups, createGroup, joinGroup, getActiveMembers,
  getBlogs, getFeaturedContent, deletePost
} from '../services/api';
import toast from 'react-hot-toast';
import { useUser } from '../context/UserContext';

// Mapeo de iconos
const iconMap: { [key: string]: React.ElementType } = {
  BookOpen: BookOpen,
  Heart: Heart,
  Users: Users,
  FileText: FileText,
  Star: Star,
  Award: Award,
  Book: Book,
  User: User,
};

// --- Interfaces ---
interface PostAuthor {
  id: number;
  username: string;
}
interface Post {
  id: number;
  author: PostAuthor | null;
  content: string;
  created_at: string;
  likes: number;
  liked_by_user: boolean;
  comments_count: number;
  comments: Comment[];
  group?: { id: number; name: string } | null;
  is_saved?: boolean;
  shared_from?: number | null;
}
interface CommentAuthor {
  id: number;
  username: string;
}
interface Comment {
  id: number;
  author: CommentAuthor;
  content: string;
  created_at: string;
}
interface Group {
  id: number;
  name: string;
  icon: string;
  members_count: number;
  is_member: boolean;
}
interface Member {
  id: number;
  username: string;
}
interface Blog {
  id: number;
  title: string;
  excerpt: string;
  image: string;
  date: string;
  read_time: string;
}
interface FeaturedContent {
  id: number;
  title: string;
  type: string;
  icon: string;
  downloads: number;
}
interface UserProfile {
  id: number;
  username: string;
  email?: string;
  nombre?: string;
  telefono?: string;
  profile_picture_url?: string;
}

// --- Componente Principal ---
const Community: React.FC = () => {
  const { userData } = useUser();
  const [posts, setPosts] = useState<Post[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [activeMembers, setActiveMembers] = useState<Member[]>([]);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [featuredContent, setFeaturedContent] = useState<FeaturedContent[]>([]);
  const [newPostContent, setNewPostContent] = useState<string>('');
  const [newGroupName, setNewGroupName] = useState<string>('');
  const [commentInputs, setCommentInputs] = useState<{ [key: number]: string }>({});
  const [showComments, setShowComments] = useState<{ [key: number]: boolean }>({});
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorLoading, setErrorLoading] = useState<string | null>(null);
  const [deletingPostId, setDeletingPostId] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setErrorLoading(null);
      try {
        const [postsData, groupsData, membersData, blogsData, featuredData] = await Promise.all([
          getPosts(), getGroups(), getActiveMembers(), getBlogs(), getFeaturedContent()
        ]);

        // Mostrar información detallada del usuario
        console.log('Usuario actual (userData):', JSON.stringify(userData, null, 2));
        
        // Mostrar información detallada de los posts
        console.log('Posts recibidos (estructura):', JSON.stringify(postsData?.[0], null, 2));
        
        // Verificar si los posts tienen la información correcta del autor
        if (postsData && postsData.length > 0) {
          postsData.forEach(post => {
            console.log(`Post ID ${post.id} - Comparación de IDs:`, {
              'post.author': JSON.stringify(post.author),
              'post.author?.id (tipo)': typeof post.author?.id,
              'post.author?.id (valor)': post.author?.id,
              'userData?.uid (tipo)': typeof userData?.uid,
              'userData?.uid (valor)': userData?.uid,
              'String(post.author?.id)': String(post.author?.id),
              'String(userData?.uid)': String(userData?.uid),
              'Es autor (===)?': post.author?.id === userData?.uid,
              'Es autor (String ===)?': String(post.author?.id) === String(userData?.uid)
            });
          });
        }

        setPosts(postsData || []);
        setGroups(groupsData || []);
        setActiveMembers(membersData || []);
        setBlogs(blogsData || []);
        setFeaturedContent(featuredData || []);
      } catch (error: any) {
        console.error('Error al cargar datos de la comunidad:', error);
        setErrorLoading('No se pudieron cargar los datos. Intenta recargar.');
        setPosts([]);
        setGroups([]);
        setActiveMembers([]);
        setBlogs([]);
        setFeaturedContent([]);
      } finally {
        setIsLoading(false);
      }
    };
    if (userData) {
      fetchData();
    }
  }, [userData]);

  // --- Handlers ---
  const handleCreatePost = async () => {
    if (!newPostContent.trim() || !userData) return;
    try {
      const newPost = await createPost({ content: newPostContent, group_id: selectedGroupId || undefined });
      setPosts((currentPosts) => [newPost, ...currentPosts]);
      setNewPostContent('');
      setSelectedGroupId(null);
      toast.success('Post creado');
    } catch (error) {
      console.error('Error crear post:', error);
      toast.error('No se pudo crear');
    }
  };

  const handleLikePost = async (postId: number) => {
    try {
      const updatedPostData = await likePost(postId);
      setPosts((currentPosts) =>
        currentPosts.map((post) =>
          post.id === postId ? { ...post, likes: updatedPostData.likes, liked_by_user: updatedPostData.liked_by_user } : post
        )
      );
    } catch (error) {
      console.error('Error like:', error);
      toast.error('Error procesar like');
    }
  };

  const handleSharePost = async (postId: number) => {
    if (!userData) return;
    try {
      const postToShare = posts.find((post) => post.id === postId);
      if (!postToShare) {
        toast.error("Post original no encontrado.");
        return;
      }
      const contentToPost = postToShare.content;
      const newSharedPost = await createPost({
        content: contentToPost,
        group_id: postToShare.group?.id || undefined,
        shared_from: postId,
      });
      setPosts((currentPosts) => [newSharedPost, ...currentPosts]);
      toast.success('Post compartido');
    } catch (error) {
      console.error('Error share:', error);
      toast.error('Error al compartir');
    }
  };

  const handleCommentPost = async (postId: number) => {
    const commentContent = commentInputs[postId] || '';
    if (!commentContent.trim() || !userData) return;
    try {
      const newCommentData = await commentPost(postId, commentContent);
      setPosts((currentPosts) =>
        currentPosts.map((post) =>
          post.id === postId
            ? { ...post, comments: [...(post.comments || []), newCommentData], comments_count: newCommentData.post_comments_count }
            : post
        )
      );
      setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
      toast.success('Comentario añadido');
    } catch (error) {
      console.error('Error comment:', error);
      toast.error('Error al comentar');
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
      const updatedPostData = await savePost(postId);
      setPosts((currentPosts) =>
        currentPosts.map((post) =>
          post.id === postId ? { ...post, is_saved: updatedPostData.is_saved } : post
        )
      );
      toast.success(updatedPostData.is_saved ? 'Post guardado' : 'Guardado eliminado');
    } catch (error) {
      console.error('Error save:', error);
      toast.error('Error al guardar');
    }
  };

  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) return;
    try {
      const newGroupData = await createGroup({ name: newGroupName });
      setGroups((currentGroups) => [...currentGroups, newGroupData]);
      setNewGroupName('');
      toast.success(`Grupo "${newGroupData.name}" creado`);
    } catch (error) {
      console.error('Error create group:', error);
      toast.error('Error al crear grupo');
    }
  };

  const handleJoinGroup = async (groupId: number) => {
    try {
      const response = await joinGroup(groupId.toString());
      setGroups((currentGroups) =>
        currentGroups.map((group) =>
          group.id === groupId ? { ...group, is_member: true, members_count: response.members_count } : group
        )
      );
      toast.success(response.message || 'Te uniste al grupo');
    } catch (error) {
      console.error('Error join group:', error);
      toast.error('Error al unirse');
    }
  };

  const handleDeletePost = async (postId: number) => {
    if (!window.confirm('¿Estás seguro de eliminar este post? Esta acción no se puede deshacer.')) return;
    setDeletingPostId(postId);
    try {
      await deletePost(postId);
      setPosts((currentPosts) => currentPosts.filter((post) => post.id !== postId));
      toast.success('Post eliminado');
    } catch (error: any) {
      console.error('Error eliminando post:', error);
      toast.error(error.message || 'No se pudo eliminar el post');
    } finally {
      setDeletingPostId(null);
    }
  };

  const filteredPosts = posts.filter((post) => {
    const contentMatch = typeof post.content === 'string' ? post.content.toLowerCase().includes(searchQuery.toLowerCase()) : false;
    const authorUsername = post.author?.username;
    const authorMatch = typeof authorUsername === 'string' ? authorUsername.toLowerCase().includes(searchQuery.toLowerCase()) : false;
    return contentMatch || authorMatch;
  });

  if (isLoading || !userData) {
    return <div className="p-6 text-center text-gray-600">Cargando...</div>;
  }
  if (errorLoading) {
    return <div className="p-6 text-center text-red-600 bg-red-50 rounded-lg">{errorLoading}</div>;
  }

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto bg-gray-50 min-h-screen">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Comunidad</h1>
        <div className="w-full sm:w-auto flex gap-2">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
            <input
              type="text"
              placeholder="Buscar posts..."
              className="pl-10 pr-4 py-2 w-full sm:w-64 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button className="p-2 rounded-xl border border-gray-300 bg-white hover:bg-gray-100 transition">
            <Filter className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold text-lg flex-shrink-0">
                {userData?.username?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="flex-1 space-y-3">
                <textarea
                  placeholder={`¿Qué estás pensando, ${userData?.username || 'tú'}?`}
                  className="w-full bg-gray-100 rounded-lg px-4 py-2 border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none transition"
                  rows={3}
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                />
                <div className="flex items-center justify-between gap-2">
                  <select
                    className="flex-grow bg-gray-100 rounded-lg px-3 py-1.5 border border-gray-200 text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    value={selectedGroupId || ''}
                    onChange={(e) => setSelectedGroupId(e.target.value ? Number(e.target.value) : null)}
                  >
                    <option value="">Compartir en: Público</option>
                    {groups.filter((g) => g.is_member).map((group) => (
                      <option key={group.id} value={group.id}>{group.name}</option>
                    ))}
                  </select>
                  <button
                    className="px-4 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition flex items-center gap-1 text-sm"
                    onClick={handleCreatePost}
                    disabled={!newPostContent.trim()}
                  >
                    <Send className="w-4 h-4" /><span>Postear</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {filteredPosts.length > 0 ? (
            filteredPosts.map((post) => (
              post && (
                <div key={post.id} className="bg-white rounded-xl shadow p-4 space-y-3 relative">
                  {/* Comparamos el ID del autor con el UID del usuario actual */}
                  {String(post.author?.id) === String(userData?.uid) && (
                    <button
                      onClick={() => handleDeletePost(post.id)}
                      className="absolute top-2 right-2 p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-full transition"
                      title="Eliminar post"
                      disabled={deletingPostId === post.id}
                    >
                      {deletingPostId === post.id ? (
                        <span className="w-4 h-4 flex items-center justify-center animate-spin">⌛</span>
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  )}
                  <div className="flex items-start gap-3 pr-8">
                    <div className="w-10 h-10 rounded-full bg-indigo-500 text-white flex items-center justify-center font-semibold text-lg flex-shrink-0">
                      {post.author?.username?.[0]?.toUpperCase() || '?'}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-1 flex-wrap">
                        <h3 className="font-semibold text-gray-800 text-sm">{post.author?.username || 'Usuario Anónimo'}</h3>
                        {post.shared_from ? (
                          (() => {
                            const originalPost = posts.find((p) => p.id === post.shared_from);
                            const originalAuthorName = originalPost?.author?.username || 'alguien';
                            return (
                              <span className="text-xs text-gray-500 ml-1">
                                compartió de <span className="font-medium text-gray-700">{originalAuthorName}</span>
                              </span>
                            );
                          })()
                        ) : (
                          post.group && (
                            <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-600 rounded-full font-medium ml-1">
                              en <span className='font-semibold'>{post.group.name}</span>
                            </span>
                          )
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">{new Date(post.created_at).toLocaleString()}</p>
                    </div>
                    <button
                      className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-full transition ml-auto self-start"
                      onClick={() => handleSavePost(post.id)}
                      title={post.is_saved ? 'Quitar guardado' : 'Guardar'}
                    >
                      <Bookmark className={`w-5 h-5 ${post.is_saved ? 'text-blue-600 fill-current' : ''}`} />
                    </button>
                  </div>
                  <p className="text-gray-800 text-sm whitespace-pre-wrap">{post.content}</p>
                  <div className="flex items-center justify-between gap-4 pt-2 border-t border-gray-100">
                    <div className="flex items-center gap-4">
                      <button
                        className="flex items-center gap-1.5 text-gray-600 hover:text-red-500 transition group"
                        onClick={() => handleLikePost(post.id)}
                      >
                        <Heart className={`w-5 h-5 group-hover:fill-current ${post.liked_by_user ? 'text-red-500 fill-current' : ''}`} />
                        <span className="text-sm font-medium">{post.likes > 0 ? post.likes : ''}</span>
                      </button>
                      <button
                        className="flex items-center gap-1.5 text-gray-600 hover:text-blue-500 transition"
                        onClick={() => toggleComments(post.id)}
                      >
                        <MessageCircle className="w-5 h-5" />
                        <span className="text-sm font-medium">{post.comments_count > 0 ? post.comments_count : ''}</span>
                      </button>
                    </div>
                    <button
                      className="flex items-center gap-1.5 text-gray-600 hover:text-green-500 transition disabled:opacity-60 disabled:cursor-not-allowed"
                      onClick={() => handleSharePost(post.id)}
                      disabled={post.author?.id === userData.id || !!post.shared_from}
                      title={
                        post.author?.id === userData.id
                          ? "No puedes compartir tus posts"
                          : post.shared_from
                          ? "Ya es compartido"
                          : "Compartir"
                      }
                    >
                      <Share2 className="w-5 h-5" />
                    </button>
                  </div>
                  {showComments[post.id] && (
                    <div className="pt-3 space-y-3 border-t border-gray-100">
                      {(post.comments?.length || 0) > 0 ? (
                        post.comments.map((comment) => (
                          comment && (
                            <div key={comment.id} className="flex items-start gap-2">
                              <div className="w-8 h-8 rounded-full bg-gray-300 text-gray-600 flex items-center justify-center text-sm font-semibold flex-shrink-0">
                                {comment.author?.username?.[0]?.toUpperCase() || '?'}
                              </div>
                              <div className="bg-gray-100 rounded-lg p-2 flex-1">
                                <p className="text-xs font-semibold text-gray-800">{comment.author?.username || 'Alguien'}</p>
                                <p className="text-sm text-gray-700 whitespace-pre-wrap">{comment.content}</p>
                                <p className="text-xs text-gray-500 mt-1">{new Date(comment.created_at).toLocaleString()}</p>
                              </div>
                            </div>
                          )
                        ))
                      ) : (
                        <p className="text-sm text-gray-500 text-center italic">Sin comentarios.</p>
                      )}
                      <div className="flex items-center gap-2 pt-2">
                        <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold text-sm flex-shrink-0">
                          {userData?.username?.[0]?.toUpperCase() || 'U'}
                        </div>
                        <input
                          type="text"
                          placeholder="Escribe un comentario..."
                          className="flex-1 bg-gray-100 rounded-full px-4 py-1.5 border border-gray-200 text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                          value={commentInputs[post.id] || ''}
                          onChange={(e) => handleCommentInputChange(post.id, e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleCommentPost(post.id)}
                        />
                        <button
                          className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 transition"
                          onClick={() => handleCommentPost(post.id)}
                          disabled={!commentInputs[post.id]?.trim()}
                          title="Enviar"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )
            ))
          ) : (
            !isLoading && <p className="text-center text-gray-500 bg-white rounded-xl shadow p-4">No hay posts para mostrar.</p>
          )}

          {(blogs?.length || 0) > 0 && (
            <div className="bg-white rounded-xl shadow">
              <div className="p-4 border-b border-gray-100">
                <h2 className="text-lg font-semibold text-gray-800">Blogs Destacados</h2>
              </div>
              <div className="divide-y divide-gray-100">
                {blogs.map((blog) => (
                  blog && (
                    <article key={blog.id} className="p-4 hover:bg-gray-50 transition-colors duration-150">
                      <div className="flex gap-4">
                        <img
                          src={blog.image || 'https://via.placeholder.com/96x96/eee/ccc?text=Blog'}
                          alt={`Imagen ${blog.title}`}
                          className="w-24 h-24 object-cover rounded-lg flex-shrink-0 bg-gray-200"
                          onError={(e) => (e.currentTarget.src = 'https://via.placeholder.com/96x96/eee/ccc?text=Error')}
                        />
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">{blog.title || 'Blog sin título'}</h3>
                          <p className="text-sm text-gray-600 mb-2 line-clamp-2">{blog.excerpt || 'Sin descripción...'}</p>
                          <div className="flex items-center gap-3 text-xs text-gray-500">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" /> {blog.date ? new Date(blog.date).toLocaleDateString() : '?'}
                            </span>
                            {blog.read_time && <><span>·</span><span>{blog.read_time}</span></>}
                          </div>
                        </div>
                      </div>
                    </article>
                  )
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6 lg:sticky lg:top-6">
          <div className="bg-white rounded-xl shadow p-4">
            <h2 className="text-md font-semibold text-gray-800 mb-3">Crear Grupo</h2>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Nombre"
                className="flex-1 bg-gray-100 rounded-lg px-3 py-1.5 border border-gray-200 text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
              />
              <button
                className="px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition text-sm"
                onClick={handleCreateGroup}
                disabled={!newGroupName.trim()}
              >
                Crear
              </button>
            </div>
          </div>

          {(groups?.length || 0) > 0 && (
            <div className="bg-white rounded-xl shadow p-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-md font-semibold text-gray-800">Grupos</h2>
              </div>
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {groups.map((group) => {
                  const GroupIcon = iconMap[group.icon] || Users;
                  return (
                    group && (
                      <div key={group.id} className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <GroupIcon className="w-5 h-5 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-medium text-gray-900 text-sm line-clamp-1">{group.name || '?'}</h3>
                          <p className="text-xs text-gray-500">{group.members_count || 0} miembro{group.members_count !== 1 ? 's' : ''}</p>
                        </div>
                        {!group.is_member ? (
                          <button
                            className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-full transition"
                            onClick={() => handleJoinGroup(group.id)}
                            title="Unirse"
                          >
                            <UserPlus className="w-4 h-4" />
                          </button>
                        ) : (
                          <span className="text-xs text-green-600 font-medium px-2 py-0.5 bg-green-100 rounded-full">Miembro</span>
                        )}
                      </div>
                    )
                  );
                })}
              </div>
            </div>
          )}

          {(activeMembers?.length || 0) > 0 && (
            <div className="bg-white rounded-xl shadow p-4">
              <h2 className="text-md font-semibold text-gray-800 mb-4">Miembros Activos</h2>
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {activeMembers.map((member) => (
                  member && (
                    <div key={member.id} className="flex items-center gap-3">
                      <div className="relative">
                        <div className="w-9 h-9 rounded-full bg-green-500 text-white flex items-center justify-center font-semibold text-base flex-shrink-0">
                          {member.username?.[0]?.toUpperCase() || '?'}
                        </div>
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900 text-sm line-clamp-1">{member.username || 'Usuario'}</h3>
                      </div>
                    </div>
                  )
                ))}
              </div>
            </div>
          )}

          {(featuredContent?.length || 0) > 0 && (
            <div className="bg-white rounded-xl shadow p-4">
              <h2 className="text-md font-semibold text-gray-800 mb-4">Contenido Destacado</h2>
              <div className="space-y-2">
                {featuredContent.map((content) => {
                  const ContentIcon = iconMap[content.icon] || FileText;
                  return (
                    content && (
                      <div key={content.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
                        <div className="p-2 bg-indigo-100 rounded-lg">
                          <ContentIcon className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-medium text-gray-900 text-sm line-clamp-1">{content.title || '?'}</h3>
                          <p className="text-xs text-gray-500">{content.type || 'Recurso'} {content.downloads > 0 && `· ${content.downloads} descargas`}</p>
                        </div>
                      </div>
                    )
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Community;