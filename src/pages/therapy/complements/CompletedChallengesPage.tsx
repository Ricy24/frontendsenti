// src/pages/therapy/complements/CompletedChallengesPage.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchUserChallenges } from '../../../services/api'; // Ajusta la ruta si es necesario
import { UserChallenge } from '../../../types/therapy'; // Ajusta la ruta si es necesario
import { Loader2, AlertTriangle, ArrowLeft, CheckCircle, FileText, Image, Video, Mic, Edit3, MessageSquare, Gift, Paperclip, Lock } from 'lucide-react'; // Añadido Lock

// Helper para obtener icono según la herramienta
const getToolIcon = (tool: string | undefined) => {
  const normalizedTool = tool?.toLowerCase() || 'unknown';
  switch (normalizedTool) {
    case 'text': return <FileText className="w-4 h-4 mr-1.5 text-blue-500" />;
    case 'drawing': return <Edit3 className="w-4 h-4 mr-1.5 text-purple-500" />;
    case 'photo': return <Image className="w-4 h-4 mr-1.5 text-green-500" />;
    case 'video': return <Video className="w-4 h-4 mr-1.5 text-red-500" />;
    case 'reflection': return <MessageSquare className="w-4 h-4 mr-1.5 text-indigo-500" />;
    case 'letter': return <Gift className="w-4 h-4 mr-1.5 text-pink-500" />;
    case 'audio': return <Mic className="w-4 h-4 mr-1.5 text-orange-500" />;
    default: return <CheckCircle className="w-4 h-4 mr-1.5 text-gray-400" />;
  }
};

const CompletedChallengesPage: React.FC = () => {
  const { therapyId: therapyIdParam } = useParams<{ therapyId: string }>();
  const navigate = useNavigate();
  const [completedChallenges, setCompletedChallenges] = useState<UserChallenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // --- ESTADOS PARA PAGINACIÓN (Añadidos) ---
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalChallenges, setTotalChallenges] = useState(0);
  const ITEMS_PER_PAGE = 10; // Define cuántos retos mostrar por página

  const therapyId = therapyIdParam ? parseInt(therapyIdParam, 10) : null;

  // --- Carga de Datos (Modificado para Paginación) ---
  const loadCompletedChallenges = useCallback(async (page = 1) => {
    if (!therapyId) {
      setError("No se especificó un ID de terapia válido.");
      setLoading(false);
      return;
    }

    // Mantener loading=true solo si es la primera carga o cambia de página
    if (page === 1) setLoading(true);
    setError(null);

    try {
      // *** AHORA PASAMOS PARÁMETROS DE PAGINACIÓN AL BACKEND ***
      // Nota: Necesitarás modificar fetchUserChallenges y el backend para soportar paginación
      const response = await fetchUserChallenges(therapyId, 'completed', page, ITEMS_PER_PAGE);

      setCompletedChallenges(response.completed_challenges || []); // <-- Usar la clave correcta
      setTotalPages(response.total_pages || 1);
      setTotalChallenges(response.count || 0);
      setCurrentPage(page);

    } catch (err: any) {
      console.error(`Error cargando retos completados (página ${page}):`, err);
      setError(err.message || 'Error al cargar los retos completados.');
      setCompletedChallenges([]); // Limpiar en caso de error
      setTotalPages(1);
      setTotalChallenges(0);
    } finally {
      // Solo quitar loading global si es la primera carga
      if (page === 1) setLoading(false);
    }
  }, [therapyId]); // Dependencia es therapyId

  useEffect(() => {
    loadCompletedChallenges(1); // Cargar la primera página al montar o si cambia therapyId
  }, [loadCompletedChallenges]);

   // --- Funciones para Paginación ---
  const handleNextPage = () => {
    if (currentPage < totalPages) {
      loadCompletedChallenges(currentPage + 1);
    }
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      loadCompletedChallenges(currentPage - 1);
    }
  };


   // --- Renderizados Condicionales (igual que antes) ---
   if (!therapyId) { /* ... */
      return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-red-50">
          <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />
          <p className="text-red-700 text-lg font-medium">Error: ID de Terapia no encontrado en la URL.</p>
          <button
            onClick={() => navigate('/dashboard/therapy')}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
          >
            Volver
          </button>
        </div>
      );
   }
   if (loading && currentPage === 1) { /* Mostrar loading solo en carga inicial */
      return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-gray-50">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mb-4" />
          <p className="text-gray-600">Cargando tus retos completados...</p>
        </div>
      );
   }
   if (error) { /* ... */
     return (
       <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-red-50">
          <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />
          <p className="text-red-700 text-center mb-4">{error}</p>
          <button
            onClick={() => loadCompletedChallenges(1)} // Reintentar cargando página 1
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors mr-2"
          >
            Reintentar
          </button>
          <button
            onClick={() => navigate(`/dashboard/therapy`)}
            className="mt-4 px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 transition-colors"
          >
            Volver
          </button>
        </div>
      );
   }

  // --- Renderizado Principal (Usa URLs prefirmadas y Paginación) ---
  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Botón Volver */}
        <button
            onClick={() => navigate(`/dashboard/therapy`)} // Ajusta si la ruta principal es diferente
            className="mb-6 inline-flex items-center text-sm text-blue-600 hover:text-blue-800"
        >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Volver a Mi Terapia
        </button>

        {/* Título */}
        <h1 className="text-3xl font-bold text-gray-800 mb-6 border-b pb-3">
          Historial de Retos Completados ({totalChallenges})
        </h1>

        {/* Controles de Paginación (Arriba) */}
         {totalPages > 1 && (
            <div className="flex justify-between items-center mb-5 text-sm">
              <button
                onClick={handlePreviousPage}
                disabled={currentPage === 1}
                className="px-3 py-1 bg-white border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Anterior
              </button>
              <span>Página {currentPage} de {totalPages}</span>
              <button
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                className="px-3 py-1 bg-white border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Siguiente
              </button>
            </div>
         )}


        {/* Lista de Retos */}
        {completedChallenges.length > 0 ? (
          <div className="space-y-5">
            {completedChallenges.map((uc) => {
              // *** Acceder al contenido procesado desde el backend ***
              const processedContent = uc.processed_content || {}; // Campo generado por el serializer
              const originalContent = uc.content || {}; // Por si acaso

              // Determinar si el contenido sensible está oculto (basado en la respuesta del backend)
              const isReflectionHidden = processedContent.reflection_hidden === true;
              const isLetterHidden = processedContent.letter_hidden === true;

              return (
                 <div key={uc.id} className="bg-white p-5 rounded-lg shadow-md border border-gray-200 transition hover:shadow-lg"> {/* Sombra más pronunciada */}
                    {/* ... (Encabezado, Descripción, Metadatos - sin cambios) ... */}
                     <div className="flex flex-col sm:flex-row justify-between sm:items-start mb-3">
                       <h2 className="text-lg font-semibold text-gray-800 mb-1 sm:mb-0 pr-4">
                         {uc.challenge.title}
                       </h2>
                       <span className="text-xs text-gray-500 flex items-center flex-shrink-0 mt-1 sm:mt-0">
                         <CheckCircle className="w-4 h-4 mr-1 text-green-500" />
                         Completado: {uc.completed_at ? new Date(uc.completed_at).toLocaleDateString() : 'N/A'}
                       </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{uc.challenge.description}</p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 mb-4 border-b pb-3">
                        <span className="flex items-center">
                            {getToolIcon(uc.challenge.tools)}
                            <span className="capitalize font-medium">{uc.challenge.tools}</span>
                        </span>
                        {uc.challenge.category?.name && (
                             <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded-full">
                               {uc.challenge.category.name}
                             </span>
                         )}
                        {/* Mostrar si la revelación está pendiente (usando info del serializer) */}
                        {(isReflectionHidden || isLetterHidden) && (
                            <span className="flex items-center ml-auto px-2 py-0.5 bg-yellow-100 text-yellow-800 rounded-full text-xs">
                                <Lock className="w-3 h-3 mr-1" />
                                Se revela el {uc.reveal_date ? new Date(uc.reveal_date).toLocaleDateString() : '??'}
                            </span>
                        )}
                    </div>

                    {/* ------------ SECCIÓN DE CONTENIDO (usa processedContent) ------------ */}
                    {Object.keys(processedContent).length > 0 || Object.keys(originalContent).length > 0 ? ( // Mostrar sección si hay algo
                      <div className="mt-3">
                        <h4 className="text-sm font-medium text-gray-600 mb-2">Tu Contenido:</h4>
                         <div className="space-y-3 bg-gray-50 p-4 rounded-md border border-gray-100">
                            {/* Texto */}
                            {processedContent.text && (
                                <p className="text-sm text-gray-800 whitespace-pre-wrap">"{processedContent.text}"</p>
                            )}
                             {/* Reflexión/Carta (mensaje de oculto ya viene del backend) */}
                            {processedContent.reflection && (
                                <p className={`text-sm whitespace-pre-wrap italic ${isReflectionHidden ? 'text-gray-500' : 'text-gray-800'}`}>
                                    "{processedContent.reflection}"
                                </p>
                            )}
                            {processedContent.letter && (
                                <div className={`text-sm ${isLetterHidden ? 'text-gray-500' : 'text-gray-800'}`}>
                                    {processedContent.recipient && processedContent.recipient !== 'unknown' && !isLetterHidden && (
                                        <p className="font-semibold mb-1">Para: {processedContent.recipient}</p>
                                    )}
                                    <p className="whitespace-pre-wrap italic">"{processedContent.letter}"</p>
                                </div>
                            )}

                            {/* Archivo (USA LA URL PREFIRMADA si existe) */}
                            {processedContent.presigned_url ? (
                               <div className="mt-2">
                                 {processedContent.content_type?.startsWith('image/') ? (
                                   <img src={processedContent.presigned_url} alt={processedContent.original_filename || 'Media'} className="max-w-full sm:max-w-md md:max-w-lg h-auto rounded border border-gray-300 shadow-sm cursor-pointer" onClick={() => window.open(processedContent.presigned_url, '_blank')} title="Ver tamaño completo"/>
                                 ) : processedContent.content_type?.startsWith('video/') ? (
                                   <video controls src={processedContent.presigned_url} className="w-full max-w-lg rounded border border-gray-300">Video no soportado. <a href={processedContent.presigned_url} target="_blank" rel="noopener noreferrer">Ver video</a></video>
                                 ) : processedContent.content_type?.startsWith('audio/') ? (
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <Mic className="text-orange-500 flex-shrink-0"/>
                                      <audio controls src={processedContent.presigned_url} className="flex-grow">Audio no soportado.</audio>
                                      <a href={processedContent.presigned_url} target="_blank" rel="noopener noreferrer" title={processedContent.original_filename || 'Descargar audio'} className="text-gray-500 hover:text-gray-700"><Paperclip size={16}/></a>
                                    </div>
                                 ) : (
                                   <a href={processedContent.presigned_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-sm text-blue-600 hover:underline"><Paperclip className="w-4 h-4 mr-1" />{processedContent.original_filename || 'Ver archivo'}</a>
                                 )}
                               </div>
                            ) : processedContent.error ? ( // Mostrar error si falló la URL prefirmada
                                <p className="text-sm text-red-500 italic">({processedContent.error})</p>
                            ) : (originalContent.storage === 'r2' && !processedContent.presigned_url) ? ( // Si era R2 pero no hay URL
                                 <p className="text-sm text-red-500 italic">(Error al cargar el archivo)</p>
                            ) : null}

                           {/* Mensaje si se completó sin contenido */}
                            {originalContent.status === 'completed_without_specific_content' && (
                                <p className="text-sm text-gray-500 italic">(Reto completado sin contenido específico)</p>
                            )}
                         </div>
                      </div>
                     ) : (
                          /* Mensaje si content está vacío */
                          <div className="mt-3 pt-3 border-t border-gray-100">
                               <p className="text-sm text-gray-500 italic">(No se registró contenido)</p>
                          </div>
                     ) }
                 </div>
              );
            })}
          </div>
        ) : (
           /* Mensaje si no hay retos completados */
          <div className="text-center py-16">
            <CheckCircle className="w-16 h-16 mx-auto text-gray-300 mb-4"/>
            <p className="text-gray-500">Aún no has completado ningún reto.</p>
            <p className="text-sm text-gray-400 mt-1">¡Sigue adelante con tu práctica diaria!</p>
          </div>
        )}

         {/* Controles de Paginación (Abajo) */}
         {totalPages > 1 && (
            <div className="flex justify-between items-center mt-8 text-sm">
              <button
                onClick={handlePreviousPage}
                disabled={currentPage === 1}
                className="px-3 py-1 bg-white border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Anterior
              </button>
              <span>Página {currentPage} de {totalPages}</span>
              <button
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                className="px-3 py-1 bg-white border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Siguiente
              </button>
            </div>
         )}

      </div>
    </div>
  );
};

export default CompletedChallengesPage;