import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bookmark, Music, Book, Film, Activity, Lightbulb, X, Heart, Coffee } from 'lucide-react';
import { getPersonalizedResources, getAllResources } from '../services/api';

const Resources: React.FC = () => {
  const [personalizedResources, setPersonalizedResources] = useState<any[]>([]);
  const [allResources, setAllResources] = useState<any[]>([]);
  const [selectedResource, setSelectedResource] = useState<any | null>(null);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  useEffect(() => {
    const fetchResources = async () => {
      try {
        const personalized = (await getPersonalizedResources()).resources || [];
        setPersonalizedResources(personalized);
        const all = (await getAllResources()).resources || [];
        setAllResources(all);
      } catch (error) {
        console.error('Error fetching resources:', error);
      }
    };
    fetchResources();
  }, []);

  const resourceIcons: { [key: string]: JSX.Element } = {
    article: <Bookmark className="w-6 h-6 text-teal-600" />,
    song: <Music className="w-6 h-6 text-purple-600" />,
    book: <Book className="w-6 h-6 text-amber-600" />,
    video: <Film className="w-6 h-6 text-rose-600" />,
    exercise: <Activity className="w-6 h-6 text-blue-600" />,
    tip: <Lightbulb className="w-6 h-6 text-orange-600" />,
    meditation: <Heart className="w-6 h-6 text-pink-600" />,
    routine: <Coffee className="w-6 h-6 text-emerald-600" />,
  };

  const categoryColors = {
    article: 'from-teal-50 to-teal-100 border-teal-200',
    song: 'from-purple-50 to-purple-100 border-purple-200',
    book: 'from-amber-50 to-amber-100 border-amber-200',
    video: 'from-rose-50 to-rose-100 border-rose-200',
    exercise: 'from-blue-50 to-blue-100 border-blue-200',
    tip: 'from-orange-50 to-orange-100 border-orange-200',
    meditation: 'from-pink-50 to-pink-100 border-pink-200',
    routine: 'from-emerald-50 to-emerald-100 border-emerald-200',
  };

  const getCategories = () => {
    const allResourceTypes = [...personalizedResources, ...allResources].map(r => r.type);
    return [...new Set(allResourceTypes)];
  };

  const filterResourcesByCategory = (resources: any[]) => {
    if (!activeCategory) return resources;
    return resources.filter(resource => resource.type === activeCategory);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
      {/* Hero Section */}
      <div className="text-center mb-12 max-w-3xl mx-auto">
        <h1 className="text-4xl font-extrabold text-gray-800 mb-4">
          Recursos para tu Bienestar Mental
        </h1>
        <p className="text-lg text-gray-600">
          Herramientas cuidadosamente seleccionadas para acompañarte en tu camino de crecimiento personal y equilibrio emocional.
        </p>
      </div>

      {/* Category Filters */}
      <div className="mb-10">
        <div className="flex flex-wrap justify-center gap-2 mb-4">
          <button
            onClick={() => setActiveCategory(null)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              activeCategory === null
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            Todos
          </button>
          {getCategories().map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${
                activeCategory === category
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
            >
              {resourceIcons[category]}
              <span className="capitalize">{category}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-12 max-w-7xl mx-auto">
        {/* Recursos Personalizados */}
        {personalizedResources.length > 0 && (
          <section className="bg-white rounded-3xl shadow-xl p-8 border border-indigo-100">
            <h2 className="text-2xl font-semibold text-indigo-700 mb-6 flex items-center">
              <Heart className="w-6 h-6 mr-2 text-rose-500" />
              Recomendados para ti
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filterResourcesByCategory(personalizedResources).map((resource) => (
                <motion.div
                  key={resource.id}
                  whileHover={{ scale: 1.03, y: -5 }}
                  whileTap={{ scale: 0.98 }}
                  className={`bg-gradient-to-br ${categoryColors[resource.type]} p-6 rounded-2xl shadow-md cursor-pointer border transition-all`}
                  onClick={() => setSelectedResource(resource)}
                >
                  <div className="flex items-start gap-4">
                    <div className="bg-white p-3 rounded-xl shadow-sm">
                      {resourceIcons[resource.type]}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 mb-1">{resource.title}</h3>
                      <p className="text-sm text-gray-600 capitalize flex items-center">
                        {resource.type}
                        {resource.duration && ` • ${resource.duration} min`}
                      </p>
                      <p className="text-sm text-gray-500 mt-2 line-clamp-2">
                        {resource.description || "Explora este recurso especialmente seleccionado para ti."}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* Todos los Recursos */}
        <section className="bg-white rounded-3xl shadow-xl p-8 border border-indigo-100">
          <h2 className="text-2xl font-semibold text-indigo-700 mb-6 flex items-center">
            <Bookmark className="w-6 h-6 mr-2 text-indigo-600" />
            Biblioteca de recursos
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filterResourcesByCategory(allResources).map((resource) => (
              <motion.div
                key={resource.id}
                whileHover={{ scale: 1.03, y: -5 }}
                whileTap={{ scale: 0.98 }}
                className={`bg-gradient-to-br ${categoryColors[resource.type]} p-6 rounded-2xl shadow-md cursor-pointer border transition-all`}
                onClick={() => setSelectedResource(resource)}
              >
                <div className="flex items-start gap-4">
                  <div className="bg-white p-3 rounded-xl shadow-sm">
                    {resourceIcons[resource.type]}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-1">{resource.title}</h3>
                    <p className="text-sm text-gray-600 capitalize flex items-center">
                      {resource.type}
                      {resource.duration && ` • ${resource.duration} min`}
                    </p>
                    <p className="text-sm text-gray-500 mt-2 line-clamp-2">
                      {resource.description || "Un recurso valioso para tu bienestar emocional."}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {selectedResource && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto relative"
            >
              <div className="sticky top-0 bg-white pt-6 px-8 pb-4 border-b border-gray-100 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className={`p-3 rounded-xl ${
                    selectedResource.type === 'article' ? 'bg-teal-100' :
                    selectedResource.type === 'song' ? 'bg-purple-100' :
                    selectedResource.type === 'book' ? 'bg-amber-100' :
                    selectedResource.type === 'video' ? 'bg-rose-100' :
                    selectedResource.type === 'exercise' ? 'bg-blue-100' : 
                    selectedResource.type === 'meditation' ? 'bg-pink-100' :
                    selectedResource.type === 'routine' ? 'bg-emerald-100' : 'bg-orange-100'
                  }`}>
                    {resourceIcons[selectedResource.type]}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-800">{selectedResource.title}</h3>
                    <p className="text-sm text-gray-500 capitalize">{selectedResource.type}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedResource(null)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-gray-600" />
                </button>
              </div>
              
              <div className="p-8">
                {selectedResource.author && (
                  <div className="mb-4 text-gray-600">
                    <strong>Autor:</strong> {selectedResource.author}
                  </div>
                )}
                
                {['article', 'exercise', 'tip', 'meditation', 'routine'].includes(selectedResource.type) ? (
                  <div className="prose prose-indigo max-w-none">
                    <p className="text-gray-700 leading-relaxed mb-4">{selectedResource.content}</p>
                    
                    {selectedResource.steps && (
                      <div className="mt-6 space-y-4">
                        <h4 className="text-lg font-semibold text-gray-800">Pasos a seguir:</h4>
                        <ol className="list-decimal pl-5 space-y-2">
                          {selectedResource.steps.map((step: string, index: number) => (
                            <li key={index} className="text-gray-700">{step}</li>
                          ))}
                        </ol>
                      </div>
                    )}
                    
                    {selectedResource.benefits && (
                      <div className="mt-6 p-4 bg-green-50 rounded-xl">
                        <h4 className="text-lg font-semibold text-green-800 mb-2">Beneficios:</h4>
                        <ul className="list-disc pl-5 space-y-1">
                          {selectedResource.benefits.map((benefit: string, index: number) => (
                            <li key={index} className="text-green-700">{benefit}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-8">
                    <p className="text-gray-700 mb-6 text-center">
                      {selectedResource.description || `Este ${selectedResource.type} ha sido seleccionado para ayudarte en tu proceso de bienestar emocional.`}
                    </p>
                    <a
                      href={selectedResource.content}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-full font-medium transition-colors flex items-center gap-2"
                    >
                      {selectedResource.type === 'song' ? (
                        <>
                          <Music className="w-5 h-5" />
                          Escuchar ahora
                        </>
                      ) : selectedResource.type === 'video' ? (
                        <>
                          <Film className="w-5 h-5" />
                          Ver ahora
                        </>
                      ) : (
                        <>
                          <Book className="w-5 h-5" />
                          Explorar recurso
                        </>
                      )}
                    </a>
                  </div>
                )}
                
                {selectedResource.tags && selectedResource.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-8">
                    {selectedResource.tags.map((tag: string) => (
                      <span key={tag} className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Resources;