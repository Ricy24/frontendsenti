import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  Calendar,
  FileText,
  BookOpen,
  Heart,
  Star,
  Award,
  Book,
  User,
  Plus,
  Check
} from 'lucide-react';
import {
  createGroup,
  joinGroup,
  GroupData,
  Member,
  BlogData,
  FeaturedContentData,
  CreateGroupRequest,
  JoinGroupResponse,
} from '@/services/api';
import toast from 'react-hot-toast';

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

interface SidebarProps {
  groups: GroupData[];
  setGroups: React.Dispatch<React.SetStateAction<GroupData[]>>;
  activeMembers: Member[];
  blogs: BlogData[];
  featuredContent: FeaturedContentData[];
  isMobile?: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  groups, 
  setGroups, 
  activeMembers, 
  blogs, 
  featuredContent,
  isMobile = false
}) => {
  const [newGroupName, setNewGroupName] = useState<string>('');
  const [expandedSection, setExpandedSection] = useState<string>('groups');
  const [isCreatingGroup, setIsCreatingGroup] = useState<boolean>(false);

  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) return;
    try {
      const groupData: CreateGroupRequest = { name: newGroupName };
      const newGroupData = await createGroup(groupData);
      setGroups((currentGroups) => [...currentGroups, newGroupData]);
      setNewGroupName('');
      setIsCreatingGroup(false);
      toast.success(`Grupo "${newGroupData.name}" creado con éxito`);
    } catch (error) {
      console.error('Error create group:', error);
      toast.error('No se pudo crear el grupo');
    }
  };

  const handleJoinGroup = async (groupId: number) => {
    try {
      const response: JoinGroupResponse = await joinGroup(groupId.toString());
      setGroups((currentGroups) =>
        currentGroups.map((group) =>
          group.id === groupId ? { ...group, is_member: true, members_count: response.members_count } : group
        )
      );
      toast.success(response.message || 'Te has unido al grupo');
    } catch (error) {
      console.error('Error join group:', error);
      toast.error('No se pudo unir al grupo');
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? '' : section);
  };

  const renderSectionContent = (section: string) => {
    switch (section) {
      case 'groups':
        return (
          <>
            {isCreatingGroup ? (
              <div className="flex flex-col gap-3 p-3 bg-blue-50 rounded-lg mb-3">
                <input
                  type="text"
                  placeholder="Nombre del grupo"
                  className="w-full px-4 py-2 rounded-lg border border-blue-200 focus:ring-2 focus:ring-blue-300 focus:border-blue-300 outline-none text-gray-700"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  autoFocus
                />
                <div className="flex gap-2">
                  <button
                    className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 transition"
                    onClick={handleCreateGroup}
                    disabled={!newGroupName.trim()}
                  >
                    <span className="flex items-center justify-center gap-1">
                      <Check className="w-4 h-4" />
                      Crear
                    </span>
                  </button>
                  <button
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                    onClick={() => setIsCreatingGroup(false)}
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setIsCreatingGroup(true)}
                className="w-full mb-3 flex items-center justify-center gap-2 px-4 py-2 bg-blue-100 text-blue-600 hover:bg-blue-200 rounded-lg transition"
              >
                <Plus className="w-4 h-4" /> Crear nuevo grupo
              </button>
            )}
            
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {groups.length > 0 ? (
                groups.map((group) => {
                  const GroupIcon = iconMap[group.icon] || Users;
                  return (
                    group && (
                      <div key={group.id} className="flex items-center p-2 bg-white rounded-lg shadow-sm">
                        <div className="p-2 bg-blue-50 rounded-lg">
                          <GroupIcon className="w-5 h-5 text-blue-500" />
                        </div>
                        <div className="flex-1 mx-3">
                          <h3 className="font-medium text-gray-800 text-sm line-clamp-1">{group.name || '?'}</h3>
                          <p className="text-xs text-gray-500">{group.members_count || 0} miembro{group.members_count !== 1 ? 's' : ''}</p>
                        </div>
                        {!group.is_member ? (
                          <button
                            className="px-2 py-1 text-blue-500 hover:bg-blue-50 rounded-lg transition flex items-center gap-1 text-xs font-medium"
                            onClick={() => handleJoinGroup(group.id)}
                            title="Unirse"
                          >
                            <UserPlus className="w-3 h-3" /> Unirme
                          </button>
                        ) : (
                          <span className="text-xs text-green-600 font-medium px-2 py-1 bg-green-50 rounded-lg">Miembro</span>
                        )}
                      </div>
                    )
                  );
                })
              ) : (
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-gray-500 text-sm">No hay grupos disponibles</p>
                </div>
              )}
            </div>
          </>
        );
        
      case 'members':
        return (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-60 overflow-y-auto pr-1">
            {activeMembers.length > 0 ? (
              activeMembers.map((member) =>
                member && (
                  <div key={member.id} className="flex flex-col items-center p-3 bg-white rounded-lg shadow-sm">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-400 to-indigo-400 text-white flex items-center justify-center font-semibold text-base flex-shrink-0">
                      {member.username?.[0]?.toUpperCase() || '?'}
                    </div>
                    <h3 className="mt-2 font-medium text-gray-800 text-sm text-center truncate w-full">
                      {member.username || 'Usuario'}
                    </h3>
                  </div>
                )
              )
            ) : (
              <div className="col-span-full text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-gray-500 text-sm">No hay miembros activos</p>
              </div>
            )}
          </div>
        );
        
      case 'blogs':
        return (
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {blogs.length > 0 ? (
              blogs.map((blog) =>
                blog && (
                  <article key={blog.id} className="p-3 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex gap-3">
                      <img
                        src={blog.image || '/api/placeholder/80/80'}
                        alt={`Imagen ${blog.title}`}
                        className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-lg flex-shrink-0 bg-gray-100"
                        onError={(e) => (e.currentTarget.src = '/api/placeholder/80/80')}
                      />
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-800 mb-1 line-clamp-2">{blog.title || 'Blog sin título'}</h3>
                        <p className="text-xs text-gray-600 mb-2 line-clamp-2">{blog.excerpt || 'Sin descripción...'}</p>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" /> {blog.date ? new Date(blog.date).toLocaleDateString() : '?'}
                          </span>
                          {blog.read_time && (
                            <>
                              <span>·</span>
                              <span>{blog.read_time}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                )
              )
            ) : (
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-gray-500 text-sm">No hay blogs disponibles</p>
              </div>
            )}
          </div>
        );
        
      case 'featured':
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
            {featuredContent.length > 0 ? (
              featuredContent.map((content) => {
                const ContentIcon = iconMap[content.icon] || FileText;
                return (
                  content && (
                    <div key={content.id} className="flex items-center gap-2 p-3 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow">
                      <div className="p-2 bg-indigo-50 rounded-lg">
                        <ContentIcon className="w-4 h-4 text-indigo-500" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-800 text-sm line-clamp-1">{content.title || '?'}</h3>
                        <p className="text-xs text-gray-500">
                          {content.type || 'Recurso'} {content.downloads > 0 && `· ${content.downloads}`}
                        </p>
                      </div>
                    </div>
                  )
                );
              })
            ) : (
              <div className="col-span-full text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-gray-500 text-sm">No hay contenido destacado</p>
              </div>
            )}
          </div>
        );
        
      default:
        return null;
    }
  };

  // Para dispositivos móviles, mostramos como tabs navegables
  if (isMobile) {
    return (
      <div className="bg-gray-50 rounded-lg p-4 mt-6">
        <div className="flex overflow-x-auto gap-2 pb-2 mb-3 scrollbar-hide">
          <button
            onClick={() => toggleSection('groups')}
            className={`flex items-center gap-1 whitespace-nowrap px-3 py-2 rounded-lg ${
              expandedSection === 'groups' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700'
            }`}
          >
            <Users className="w-4 h-4" /> Grupos ({groups.length})
          </button>
          <button
            onClick={() => toggleSection('members')}
            className={`flex items-center gap-1 whitespace-nowrap px-3 py-2 rounded-lg ${
              expandedSection === 'members' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700'
            }`}
          >
            <User className="w-4 h-4" /> Miembros ({activeMembers.length})
          </button>
          <button
            onClick={() => toggleSection('blogs')}
            className={`flex items-center gap-1 whitespace-nowrap px-3 py-2 rounded-lg ${
              expandedSection === 'blogs' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700'
            }`}
          >
            <BookOpen className="w-4 h-4" /> Blogs ({blogs.length})
          </button>
          <button
            onClick={() => toggleSection('featured')}
            className={`flex items-center gap-1 whitespace-nowrap px-3 py-2 rounded-lg ${
              expandedSection === 'featured' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700'
            }`}
          >
            <Star className="w-4 h-4" /> Destacados ({featuredContent.length})
          </button>
        </div>
        
        {expandedSection && renderSectionContent(expandedSection)}
      </div>
    );
  }

  // Para pantallas mayores, mostramos el sidebar completo
  return (
    <div className="space-y-6 lg:sticky lg:top-6">
      {/* Grupos */}
      <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-100">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-medium text-gray-800 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-500" /> Grupos
          </h2>
          {!isCreatingGroup && (
            <button
              onClick={() => setIsCreatingGroup(true)}
              className="p-1 rounded-md hover:bg-blue-50 text-blue-500 transition"
              title="Crear grupo"
              disabled // Disable the button
            >
              <Plus className="w-5 h-5" />
            </button>
          )}
        </div>
        
        {isCreatingGroup && (
          <div className="flex gap-2 p-3 bg-blue-50 rounded-lg mb-4">
            <input
              type="text"
              placeholder="Nombre del grupo"
              className="flex-1 px-3 py-1.5 rounded-md border border-blue-200 focus:ring-2 focus:ring-blue-300 focus:border-blue-300 outline-none text-gray-700"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              autoFocus
              disabled // Disable the input
            />
            <button
              className="px-3 py-1.5 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50 transition cursor-not-allowed"
              onClick={handleCreateGroup}
              disabled={!newGroupName.trim() || true} // Disable the button always
            >
              Crear
            </button>
            <button
              className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-md transition"
              onClick={() => setIsCreatingGroup(false)}
              title="Cancelar"
            >
              ✕
            </button>
          </div>
        )}
        
        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
          {groups.length > 0 ? (
            groups.map((group) => {
              const GroupIcon = iconMap[group.icon] || Users;
              return (
                group && (
                  <div key={group.id} className="flex items-center gap-3 p-2 hover:bg-blue-50 rounded-lg transition">
                    <div className="p-2 bg-blue-50 rounded-lg">
                      <GroupIcon className="w-4 h-4 text-blue-500" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-800 text-sm line-clamp-1">{group.name || '?'}</h3>
                      <p className="text-xs text-gray-500">{group.members_count || 0} miembro{group.members_count !== 1 ? 's' : ''}</p>
                    </div>
                    {!group.is_member ? (
                      <button
                        className="p-1.5 text-blue-500 hover:bg-blue-100 rounded-full transition"
                        onClick={() => handleJoinGroup(group.id)}
                        title="Unirse"
                      >
                        <UserPlus className="w-4 h-4" />
                      </button>
                    ) : (
                      <span className="text-xs text-green-600 font-medium px-2 py-0.5 bg-green-50 rounded-full">Miembro</span>
                    )}
                  </div>
                )
              );
            })
          ) : (
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-gray-500 text-sm">No hay grupos disponibles</p>
              <button
                onClick={() => setIsCreatingGroup(true)}
                className="mt-2 text-blue-500 text-sm hover:underline"
              >
                Crea el primer grupo
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Miembros Activos */}
      {activeMembers.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-100">
          <h2 className="text-lg font-medium text-gray-800 flex items-center gap-2 mb-4">
            <User className="w-5 h-5 text-indigo-500" /> Miembros Activos
          </h2>
          <div className="grid grid-cols-3 gap-2 max-h-40 overflow-y-auto pr-1">
            {activeMembers.map((member) =>
              member && (
                <div key={member.id} className="flex flex-col items-center p-2">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-400 to-indigo-400 text-white flex items-center justify-center font-semibold text-base flex-shrink-0">
                    {member.username?.[0]?.toUpperCase() || '?'}
                  </div>
                  <h3 className="mt-1 font-medium text-gray-800 text-xs text-center truncate w-full">
                    {member.username || 'Usuario'}
                  </h3>
                </div>
              )
            )}
          </div>
        </div>
      )}

      {/* Blogs Destacados */}
      {blogs.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-100">
          <div className="p-4 border-b border-gray-100">
            <h2 className="text-lg font-medium text-gray-800 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-green-500" /> Blogs Destacados
            </h2>
          </div>
          <div className="divide-y divide-gray-100">
            {blogs.slice(0, 3).map((blog) =>
              blog && (
                <article key={blog.id} className="p-3 hover:bg-gray-50 transition-colors duration-150">
                  <div className="flex gap-3">
                    <img
                      src={blog.image || '/api/placeholder/64/64'}
                      alt={`Imagen ${blog.title}`}
                      className="w-16 h-16 object-cover rounded-lg flex-shrink-0 bg-gray-100"
                      onError={(e) => (e.currentTarget.src = '/api/placeholder/64/64')}
                    />
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-800 mb-1 line-clamp-2 text-sm">{blog.title || 'Blog sin título'}</h3>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {blog.date ? new Date(blog.date).toLocaleDateString() : '?'}
                        </span>
                        {blog.read_time && (
                          <>
                            <span>·</span>
                            <span>{blog.read_time}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              )
            )}
          </div>
          {blogs.length > 3 && (
            <div className="p-3 text-center border-t border-gray-100">
              <button className="text-blue-500 text-sm hover:underline">
                Ver todos los blogs ({blogs.length})
              </button>
            </div>
          )}
        </div>
      )}

      {/* Contenido Destacado */}
      {featuredContent.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-100">
          <h2 className="text-lg font-medium text-gray-800 flex items-center gap-2 mb-4">
            <Star className="w-5 h-5 text-amber-500" /> Contenido Destacado
          </h2>
          <div className="grid grid-cols-1 gap-2">
            {featuredContent.map((content) => {
              const ContentIcon = iconMap[content.icon] || FileText;
              return (
                content && (
                  <div key={content.id} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer">
                    <div className="p-2 bg-indigo-50 rounded-lg">
                      <ContentIcon className="w-4 h-4 text-indigo-500" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-800 text-sm line-clamp-1">{content.title || '?'}</h3>
                      <p className="text-xs text-gray-500">
                        {content.type || 'Recurso'} {content.downloads > 0 && `· ${content.downloads} descargas`}
                      </p>
                    </div>
                  </div>
                )
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Sidebar;