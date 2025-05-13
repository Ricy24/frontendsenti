// src/pages/PsychologistsListPage.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom'; // Link para futuros detalles
import { fetchPublicPsychologists } from '../services/api';
import { PsychologistPublic, PsychologistListResponse } from '../types/psychologist'; // Ajusta la ruta
import { Loader2, WifiOff, User, Award, Languages, Info, Search, ChevronLeft, ChevronRight } from 'lucide-react';

// Helper para construir URL de imagen (similar al del dashboard)
const baseApiUrl = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';
const getFullImageUrl = (path: string | null | undefined): string | null => {
    if (!path) return '/default-avatar.png'; // Imagen por defecto
    if (path.startsWith('http://') || path.startsWith('https://')) {
        return path;
    }
    if (path.startsWith('/')) {
        const cleanBase = baseApiUrl.endsWith('/') ? baseApiUrl.slice(0, -1) : baseApiUrl;
        return `${cleanBase}${path}`;
    }
    // Si no es reconocible, intentar mostrarla o usar default
    console.warn("Formato de ruta de imagen no reconocido:", path);
    return '/default-avatar.png';
};


const PsychologistsListPage: React.FC = () => {
    const [psychologists, setPsychologists] = useState<PsychologistPublic[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [pagination, setPagination] = useState<{ currentPage: number; totalPages: number; totalItems: number }>({
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
    });

    const [searchParams, setSearchParams] = useSearchParams();

    // Función para obtener datos
    const loadPsychologists = useCallback(async (page: number) => {
        setLoading(true);
        setError(null);
        try {
            const response: PsychologistListResponse = await fetchPublicPsychologists(page, 9); // 9 para grid 3x3
            setPsychologists(response.psychologists);
            setPagination({
                currentPage: response.page,
                totalPages: response.total_pages,
                totalItems: response.total,
            });
        } catch (err: any) {
            setError(err.message || 'Ocurrió un error al cargar las psicólogas.');
            setPsychologists([]);
            setPagination({ currentPage: 1, totalPages: 1, totalItems: 0 });
        } finally {
            setLoading(false);
        }
    }, []);

    // Carga inicial y al cambiar página en URL
    useEffect(() => {
        const pageFromUrl = parseInt(searchParams.get('page') || '1', 10);
        loadPsychologists(pageFromUrl);
    }, [searchParams, loadPsychologists]);

    // Handler para cambiar de página
    const handlePageChange = (newPage: number) => {
        if (newPage >= 1 && newPage <= pagination.totalPages) {
            setSearchParams({ page: newPage.toString() });
            // useEffect se encargará de recargar
            window.scrollTo(0, 0); // Scroll al inicio
        }
    };


    // --- Renderizado ---

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-gray-600">
                <Loader2 className="w-12 h-12 animate-spin text-teal-600 mb-4" />
                <p>Cargando psicólogas...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-red-50 text-red-700 p-4">
                <WifiOff className="w-16 h-16 mb-4" />
                <h2 className="text-2xl font-semibold mb-2">Error de Conexión</h2>
                <p className="text-center mb-6">{error}</p>
                <button
                    onClick={() => loadPsychologists(pagination.currentPage)}
                    className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                    Intentar de nuevo
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-teal-50 via-blue-50 to-indigo-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="container mx-auto max-w-7xl">
                <header className="text-center mb-10 md:mb-16">
                    <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-800 mb-3">
                        Conoce a Nuestras Psicólogas
                    </h1>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Explora los perfiles de nuestras profesionales y encuentra la indicada para ti.
                    </p>
                    {/* Aquí podrías añadir filtros si los implementas */}
                    {/* <div className="mt-6 max-w-lg mx-auto"> <SearchInput onSearch={handleSearch} /> </div> */}
                </header>

                {psychologists.length === 0 ? (
                    <div className="text-center py-16">
                        <Search className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                        <h3 className="text-xl font-semibold text-gray-700">No se encontraron psicólogas</h3>
                        <p className="text-gray-500 mt-2">Intenta ajustar tu búsqueda o vuelve más tarde.</p>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {psychologists.map((psychologist) => (
                                <motion.div // Opcional: Añadir animación con framer-motion si lo usas
                                    key={psychologist.id}
                                    className="bg-white rounded-xl shadow-lg overflow-hidden flex flex-col transition-shadow duration-300 hover:shadow-xl"
                                    // layout // si usas framer-motion
                                    // initial={{ opacity: 0, y: 20 }}
                                    // animate={{ opacity: 1, y: 0 }}
                                    // transition={{ duration: 0.5 }}
                                >
                                    <div className="p-6 flex-grow">
                                        <div className="flex items-center mb-4">
                                            <img
                                                src={getFullImageUrl(psychologist.profile_pic)}
                                                alt={`Foto de ${psychologist.nombre}`}
                                                className="w-16 h-16 rounded-full object-cover border-2 border-teal-100 mr-4"
                                                onError={(e) => (e.currentTarget.src = '/default-avatar.png')}
                                            />
                                            <div>
                                                <h2 className="text-xl font-bold text-gray-800">{psychologist.nombre}</h2>
                                                {/* Podrías mostrar país si lo tienes */}
                                                {/* <p className="text-sm text-gray-500">{psychologist.country}</p> */}
                                            </div>
                                        </div>

                                        {psychologist.profile?.bio && (
                                            <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                                                {psychologist.profile.bio}
                                            </p>
                                        )}

                                        {psychologist.profile?.specialties && psychologist.profile.specialties.length > 0 && (
                                            <div className="mb-3">
                                                <h4 className="text-xs font-semibold text-gray-500 uppercase mb-1 flex items-center"><Award size={12} className="mr-1"/> Especialidades</h4>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {psychologist.profile.specialties.slice(0, 3).map((spec) => ( // Mostrar solo algunas
                                                        <span key={spec.name} className="px-2 py-0.5 bg-teal-100 text-teal-800 text-xs font-medium rounded-full">{spec.name}</span>
                                                    ))}
                                                    {psychologist.profile.specialties.length > 3 && <span className="text-xs text-gray-500">...</span>}
                                                </div>
                                            </div>
                                        )}

                                        {psychologist.profile?.languages && psychologist.profile.languages.length > 0 && (
                                           <div className="mb-4">
                                                <h4 className="text-xs font-semibold text-gray-500 uppercase mb-1 flex items-center"><Languages size={12} className="mr-1"/> Idiomas</h4>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {psychologist.profile.languages.map((lang) => (
                                                        <span key={lang.name} className="px-2 py-0.5 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">{lang.name}</span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {psychologist.profile?.years_experience !== null && psychologist.profile?.years_experience !== undefined && (
                                             <p className="text-xs text-gray-500">
                                                <Info size={12} className="inline mr-1"/>
                                                {psychologist.profile.years_experience} años de experiencia
                                            </p>
                                        )}

                                    </div>
                                    <div className="bg-gray-50 px-6 py-3 mt-auto">
                                        {/* En el futuro, este Link podría ir a un perfil público detallado */}
                                        <Link
                                            to={`/psychologist/${psychologist.id}/profile`} // Ruta de ejemplo, necesitarás crearla
                                            className="block w-full text-center px-4 py-2 bg-teal-600 text-white text-sm font-medium rounded-lg hover:bg-teal-700 transition-colors"
                                            onClick={(e) => { e.preventDefault(); alert('Vista de perfil detallado aún no implementada.'); }} // Placeholder
                                        >
                                            Ver Perfil Completo
                                        </Link>
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        {/* Paginación */}
                        {pagination.totalPages > 1 && (
                             <div className="mt-12 flex justify-center items-center space-x-4">
                                <button
                                    onClick={() => handlePageChange(pagination.currentPage - 1)}
                                    disabled={pagination.currentPage === 1}
                                    className="p-2 rounded-md bg-white text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed border border-gray-300 shadow-sm"
                                    aria-label="Página anterior"
                                >
                                    <ChevronLeft size={20} />
                                </button>
                                <span className="text-sm text-gray-700">
                                    Página <span className="font-semibold">{pagination.currentPage}</span> de <span className="font-semibold">{pagination.totalPages}</span>
                                </span>
                                <button
                                    onClick={() => handlePageChange(pagination.currentPage + 1)}
                                    disabled={pagination.currentPage === pagination.totalPages}
                                    className="p-2 rounded-md bg-white text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed border border-gray-300 shadow-sm"
                                    aria-label="Página siguiente"
                                >
                                    <ChevronRight size={20} />
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

// Opcional: importar motion si decides usarlo
import { motion } from 'framer-motion';

export default PsychologistsListPage;