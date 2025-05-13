import React, { useState, useEffect } from 'react';
import { Search, Filter, Users, BookOpen, TrendingUp, ChevronDown, Plus, UserPlus, FileText } from 'lucide-react';
import {
  getPosts,
  getGroups,
  getActiveMembers,
  getBlogs,
  getFeaturedContent,
  Post,
  GroupData,
  Member,
  BlogData,
  FeaturedContentData,
} from '@/services/api';
import { useUser } from '@/context/UserContext';
import PostForm from './components/PostForm';
import PostList from './components/PostList';
import Sidebar from './components/Sidebar';
import GroupCreateModal from './components/GroupCreateModal'; // New component for creating groups
import toast from 'react-hot-toast';

const Community: React.FC = () => {
  const { userData } = useUser();
  const [posts, setPosts] = useState<Post[]>([]);
  const [groups, setGroups] = useState<GroupData[]>([]);
  const [activeMembers, setActiveMembers] = useState<Member[]>([]);
  const [blogs, setBlogs] = useState<BlogData[]>([]);
  const [featuredContent, setFeaturedContent] = useState<FeaturedContentData[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorLoading, setErrorLoading] = useState<string | null>(null);
  const [showMobileSidebar, setShowMobileSidebar] = useState<boolean>(false);
  const [showGroupModal, setShowGroupModal] = useState<boolean>(false); // New state for group creation modal
  const [activeMobileTab, setActiveMobileTab] = useState<'posts' | 'groups' | 'members'>('posts'); // Mobile navigation state

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setErrorLoading(null);
      try {
        const [postsData, groupsData, membersData, blogsData, featuredData] = await Promise.all([
          getPosts(),
          getGroups(),
          getActiveMembers(),
          getBlogs(),
          getFeaturedContent(),
        ]);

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

  const filteredPosts = posts.filter((post) => {
    if (!searchQuery.trim()) return true;
    const contentMatch = typeof post.content === 'string' ? post.content.toLowerCase().includes(searchQuery.toLowerCase()) : false;
    const authorUsername = post.author?.username;
    const authorMatch = typeof authorUsername === 'string' ? authorUsername.toLowerCase().includes(searchQuery.toLowerCase()) : false;
    return contentMatch || authorMatch;
  });

  const handleCreateGroup = (groupData: any) => {
    // Function to handle group creation
    // This would call your API to create a group and then update the state
    const newGroup = {
      id: `group-${Date.now()}`,
      name: groupData.name,
      description: groupData.description,
      memberCount: 1,
      createdBy: userData,
      // Add other properties as needed
    };
    
    setGroups([newGroup, ...groups]);
    setShowGroupModal(false);
    toast.success('Grupo creado exitosamente');
  };

  // Handler for mobile tab switching
  const handleTabChange = (tab: 'posts' | 'groups' | 'members') => {
    setActiveMobileTab(tab);
    if (tab !== 'posts') {
      setShowMobileSidebar(true);
    } else {
      setShowMobileSidebar(false);
    }
  };

  if (isLoading || !userData) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-b from-blue-50 to-gray-50">
        <div className="p-8 rounded-xl bg-white shadow-sm">
          <div className="animate-pulse flex flex-col items-center">
            <div className="h-12 w-12 bg-blue-100 rounded-full mb-4"></div>
            <div className="h-4 w-48 bg-gray-100 rounded mb-2"></div>
            <div className="h-3 w-36 bg-gray-100 rounded"></div>
          </div>
          <p className="mt-4 text-center text-gray-500">Cargando comunidad...</p>
        </div>
      </div>
    );
  }
  
  if (errorLoading) {
    return (
      <div className="p-6 max-w-2xl mx-auto mt-12">
        <div className="p-6 text-center text-red-500 bg-red-50 rounded-xl border border-red-100 shadow-sm">
          <div className="mb-3 flex justify-center">
            <div className="rounded-full bg-red-100 p-3">
              <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938-9h13.856c1.54 0 2.502 1.667 1.732 3L13.732 19c-.77 1.333-2.694 1.333-3.464 0L3.34 9c-.77-1.333.192-3 1.732-3z"></path>
              </svg>
            </div>
          </div>
          <h3 className="text-lg font-medium mb-2">Error de conexión</h3>
          <p className="text-gray-600">{errorLoading}</p>
          <button 
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
            onClick={() => window.location.reload()}
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  // Mobile navigation tabs component
  const MobileNavTabs = () => (
    <div className="bg-white shadow-sm border-t border-gray-200 fixed bottom-0 left-0 right-0 z-10 lg:hidden">
      <div className="grid grid-cols-3 text-center">
        <button 
          className={`py-3 flex flex-col items-center justify-center ${activeMobileTab === 'posts' ? 'text-blue-500 border-t-2 border-blue-500' : 'text-gray-500'}`}
          onClick={() => handleTabChange('posts')}
        >
          <FileText className="w-5 h-5 mb-1" />
          <span className="text-xs font-medium">Posts</span>
        </button>
        <button 
          className={`py-3 flex flex-col items-center justify-center ${activeMobileTab === 'groups' ? 'text-blue-500 border-t-2 border-blue-500' : 'text-gray-500'}`}
          onClick={() => handleTabChange('groups')}
        >
          <Users className="w-5 h-5 mb-1" />
          <span className="text-xs font-medium">Grupos</span>
        </button>
        <button 
          className={`py-3 flex flex-col items-center justify-center ${activeMobileTab === 'members' ? 'text-blue-500 border-t-2 border-blue-500' : 'text-gray-500'}`}
          onClick={() => handleTabChange('members')}
        >
          <BookOpen className="w-5 h-5 mb-1" />
          <span className="text-xs font-medium">Blogs</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="bg-gradient-to-b from-blue-50 to-gray-50 min-h-screen pb-16 lg:pb-0">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-3 md:py-4">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-500 text-white p-2 rounded-lg">
                <Users className="w-5 h-5" />
              </div>
              <h1 className="text-xl md:text-2xl font-semibold text-gray-800">Comunidad</h1>
            </div>
            
            <div className="flex items-center space-x-2">
              <div className="relative hidden md:block">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Buscar en la comunidad..."
                  className="pl-10 pr-4 py-2 w-64 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 outline-none transition"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              
              {/* Desktop filter and create buttons */}
              <div className="hidden md:flex space-x-2">
                <button 
                  className="p-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 transition"
                  aria-label="Filtrar"
                >
                  <Filter className="w-5 h-5 text-gray-600" />
                </button>
                
                <button 
                  className="px-4 py-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition flex items-center space-x-2 opacity-50 cursor-not-allowed"
                  onClick={() => {}}
                  disabled
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Crear Grupo</span>
                </button>
              </div>
              
              {/* Mobile dropdown toggle */}
              <button 
                className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition md:hidden"
                onClick={() => setShowMobileSidebar(!showMobileSidebar)}
                aria-label="Mostrar menú"
              >
                <ChevronDown className={`w-5 h-5 transition-transform ${showMobileSidebar ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </div>
          
          {/* Mobile search */}
          <div className="pb-3 md:hidden">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Buscar posts..."
                className="pl-10 pr-4 py-2 w-full rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 outline-none transition"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Content column */}
          <div className={`lg:col-span-2 space-y-4 sm:space-y-6 ${!showMobileSidebar || activeMobileTab === 'posts' ? 'block' : 'hidden lg:block'}`}>
            <PostForm
              userData={userData}
              groups={groups}
              setPosts={setPosts}
            />
            
            {filteredPosts.length > 0 ? (
              <PostList
                posts={filteredPosts}
                userData={userData}
                setPosts={setPosts}
              />
            ) : searchQuery ? (
              <div className="bg-white rounded-xl shadow-sm p-6 text-center border border-gray-200">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-50 mb-4">
                  <Search className="w-6 h-6 text-blue-500" />
                </div>
                <h3 className="text-lg font-medium text-gray-800 mb-2">No hay resultados</h3>
                <p className="text-gray-600">
                  No se encontraron publicaciones que coincidan con "{searchQuery}".
                  <br />Intenta con otra búsqueda o publica algo nuevo.
                </p>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm p-6 text-center border border-gray-200">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-50 mb-4">
                  <FileText className="w-6 h-6 text-blue-500" />
                </div>
                <h3 className="text-lg font-medium text-gray-800 mb-2">Sin publicaciones</h3>
                <p className="text-gray-600">
                  Aún no hay publicaciones en la comunidad.
                  <br />¡Sé el primero en compartir algo interesante!
                </p>
              </div>
            )}
          </div>
          
          {/* Sidebar - Desktop version */}
          <div className="hidden lg:block">
            <Sidebar
              groups={groups}
              setGroups={setGroups}
              activeMembers={activeMembers}
              blogs={blogs}
              featuredContent={featuredContent}
              onCreateGroup={() => setShowGroupModal(true)}
            />
          </div>
          
          {/* Sidebar - Mobile version (conditionally shown) */}
          {(showMobileSidebar || activeMobileTab !== 'posts') && (
            <div className="lg:hidden col-span-full">
              <Sidebar
                groups={groups}
                setGroups={setGroups}
                activeMembers={activeMembers}
                blogs={blogs}
                featuredContent={featuredContent}
                isMobile={true}
                activeTab={activeMobileTab !== 'posts' ? activeMobileTab : undefined}
                onCreateGroup={() => setShowGroupModal(true)}
              />
            </div>
          )}
        </div>
      </div>
      
      {/* Mobile bottom navigation */}
      <MobileNavTabs />
      
      {/* Floating action button for mobile - direct group creation */}
      <div className="lg:hidden fixed bottom-20 right-6 z-20">
        <button 
          className="flex items-center justify-center w-14 h-14 rounded-full bg-blue-500 text-white shadow-lg hover:bg-blue-600 transition opacity-50 cursor-not-allowed"
          aria-label="Crear grupo"
          onClick={() => {}}
          disabled
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>
      
      {/* Group Creation Modal */}
      {showGroupModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-gray-800">Crear Nuevo Grupo</h3>
                <button 
                  className="text-gray-400 hover:text-gray-600"
                  onClick={() => setShowGroupModal(false)}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              {/* Group creation form would go here */}
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                handleCreateGroup({
                  name: formData.get('name'),
                  description: formData.get('description'),
                });
              }}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nombre del grupo
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
                      placeholder="Nombre del grupo"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Descripción
                    </label>
                    <textarea
                      name="description"
                      rows={4}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
                      placeholder="Describe el propósito del grupo"
                    ></textarea>
                  </div>
                  
                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      type="button"
                      className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
                      onClick={() => setShowGroupModal(false)}
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
                    >
                      Crear Grupo
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Community;