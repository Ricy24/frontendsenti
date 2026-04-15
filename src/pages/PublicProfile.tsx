import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users, Flower2, Sparkles, Link as LinkIcon, Copy, Share2 as ShareIcon, X, Lock
} from 'lucide-react';
import { useUser } from '../context/UserContext';
import {
    fetchPublicProfile, fetchPrivateProfile, fetchPlant, fetchPublicPlant,
    customizePlant, createTherapy, generateInvitationLink, leaveTherapy
} from '../services/api'; // Asegúrate que generateInvitationLink exista en tu API service
import toast from 'react-hot-toast';

// --- Interfaces de Datos ---
const plantDesigns: { [key: string]: string } = {
    'Cactus': '/SVG/planta1.svg', 'Suculenta': '/SVG/planta2.svg',
    'Helecho': '/SVG/planta3.svg', 'Rosa': '/SVG/planta4.svg',
    'Lavanda': '/SVG/planta5.svg', 'Girasol': '/SVG/planta1.svg',
    'Roble': '/SVG/arboles/arbol1.webp', 'Pino': '/SVG/arboles/arbol2.webp',
    'Cerezo': '/SVG/arboles/arbol3.webp',
};

interface Therapy {
    id: number;
    tipo: 'individual' | 'pareja' | 'familiar';
    herramientas: any;
    miembros_count?: number;
    limite_miembros?: number;
    es_lider?: boolean; // Propiedad para saber si el usuario actual es el creador
    shared_moods?: any[];
    miembros_nombres?: string[];
    user_id?: number;
    invitation_token?: string; // El token de invitación devuelto por la API
}

interface Plant {
    id: number;
    name: string;
    level: number;
    design: string;
    type: string;
    current_streak: number;
}

interface ProfileData {
    nombre: string;
    email?: string;
    fecha_registro: string;
    therapies: Therapy[];
    is_own_profile?: boolean;
    gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say' | null;
    birthdate?: string | null;
    profile_pic_url?: string | null;
}

// --- Componente para Mostrar la Invitación ---
interface InvitationDisplayProps {
    therapy: Therapy;
    onClose: () => void;
}

function InvitationDisplay({ therapy, onClose }: InvitationDisplayProps) {
    const [inviteLink, setInviteLink] = useState<string | null>(therapy.invitation_token ? `${window.location.origin}/accept-invitation/${therapy.invitation_token}` : null);
    const [loading, setLoading] = useState(!therapy.invitation_token);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!therapy.invitation_token) {
            const fetchInvite = async () => {
                try {
                    const data = await generateInvitationLink(therapy.id);
                    setInviteLink(`${window.location.origin}/accept-invitation/${data.token}`);
                } catch (e: any) {
                    const msg = e.response?.data?.error || 'Error generando el link de invitación.';
                    setError(msg);
                    toast.error(msg);
                } finally {
                    setLoading(false);
                }
            };
            fetchInvite();
        }
    }, [therapy.id, therapy.invitation_token]);

    const handleCopy = () => {
        if (inviteLink) {
            navigator.clipboard.writeText(inviteLink);
            toast.success('¡Link copiado!');
        }
    };
    
    const handleShare = async () => {
        if (navigator.share && inviteLink) {
            try {
                await navigator.share({
                    title: `Invitación a terapia de ${therapy.tipo}`,
                    text: `Únete a mi terapia de ${therapy.tipo} en Senti.`,
                    url: inviteLink,
                });
            } catch (err: any) {
                if (err.name !== 'AbortError') {
                    toast.error('No se pudo compartir.');
                }
            }
        } else if (inviteLink) {
            handleCopy();
            toast.info('El link fue copiado. ¡Puedes pegarlo donde quieras!');
        }
    };


    return (
        <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 p-5 rounded-lg bg-indigo-50 border border-indigo-200 shadow-inner relative"
        >
            <button onClick={onClose} className="absolute top-2 right-2 p-1 text-indigo-500 hover:bg-indigo-100 rounded-full">
                <X size={18} />
            </button>
            <h5 className="text-sm font-semibold text-indigo-800 mb-3">Invitar a Terapia de {therapy.tipo}</h5>
            {loading && <p className="text-sm text-indigo-700">Generando link...</p>}
            {error && <p className="text-sm text-red-600">{error}</p>}
            {inviteLink && !loading && (
                <div className="space-y-3">
                     <p className="text-xs text-indigo-700/90">
                        Comparte este link único. Solo la persona que lo abra podrá unirse.
                    </p>
                    <div className="flex items-center gap-2 bg-white p-2 rounded-md border">
                        <input type="text" value={inviteLink} readOnly className="flex-grow p-1 border-none outline-none text-sm font-mono bg-transparent"/>
                        <button onClick={handleCopy} className="p-1.5 text-indigo-600 hover:bg-indigo-100 rounded-md">
                            <Copy size={16} />
                        </button>
                    </div>
                     <button onClick={handleShare} className="flex items-center gap-1.5 px-3 py-1 bg-indigo-500 text-white rounded-md text-xs font-medium hover:bg-indigo-600">
                        <ShareIcon size={14} /> Compartir
                    </button>
                </div>
            )}
        </motion.div>
    );
}

// --- Componente para Crear Terapias ---
interface CreateTherapyModalProps {
    onClose: () => void;
    onSuccess: (newTherapy: Therapy) => void;
}

const CreateTherapyModal: React.FC<CreateTherapyModalProps> = ({ onClose, onSuccess }) => {
    const [therapyType, setTherapyType] = useState<'pareja' | 'familiar'>('pareja');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleCreate = async () => {
        setLoading(true);
        setError(null);
        try {
            const newTherapy = await createTherapy({ tipo: therapyType });
            toast.success(`¡Terapia de ${therapyType} creada!`);
            onSuccess(newTherapy);
        } catch (e: any) {
            const msg = e.response?.data?.error || 'Error al crear la terapia';
            setError(msg);
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl" onClick={e => e.stopPropagation()}>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Crear Nueva Terapia</h3>
                {error && <div className="mb-4 p-3 bg-red-50 border rounded-lg text-sm text-red-600">{error}</div>}
                <div className="mb-5">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Tipo de Terapia</label>
                    <div className="grid grid-cols-2 gap-3">
                        {['pareja', 'familiar'].map(type => (
                            <button key={type} onClick={() => setTherapyType(type as 'pareja' | 'familiar')}
                                className={`py-3 px-4 rounded-lg border flex items-center justify-center gap-2 transition-colors ${therapyType === type ? 'bg-indigo-50 border-indigo-300' : 'hover:bg-gray-50'}`}>
                                <Users size={18} />
                                <span className="font-medium capitalize">{type}</span>
                            </button>
                        ))}
                    </div>
                </div>
                <div className="flex gap-3 mt-6">
                    <button onClick={handleCreate} disabled={loading} className="flex-1 py-2.5 px-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50">
                        {loading ? 'Creando...' : 'Crear Terapia'}
                    </button>
                    <button onClick={onClose} className="flex-1 py-2.5 px-4 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300">Cancelar</button>
                </div>
                <p className="mt-4 text-xs text-gray-500">
                    {therapyType === 'pareja'
                        ? 'Permite a 2 personas compartir una planta y objetivos.'
                        : 'Permite hasta 5 miembros compartir una planta y objetivos.'}
                </p>
            </motion.div>
        </motion.div>
    );
};

// --- Componente Principal ---
const PublicProfile: React.FC = () => {
    const { userId } = useParams<{ userId?: string }>();
    const navigate = useNavigate();
    const { userData, loading: userLoading } = useUser();

    const [profile, setProfile] = useState<ProfileData | null>(null);
    const [therapies, setTherapies] = useState<Therapy[]>([]);
    const [plants, setPlants] = useState<{ [key: number]: Plant }>({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isOwnProfile, setIsOwnProfile] = useState(false);

    const [showCustomizePlantModal, setShowCustomizePlantModal] = useState<number | null>(null);
    const [newPlantName, setNewPlantName] = useState('');
    const [showCreateTherapyModal, setShowCreateTherapyModal] = useState(false);
    const [visibleInviteTherapyId, setVisibleInviteTherapyId] = useState<number | null>(null);

    const loadProfileData = useCallback(async () => {
        if (userLoading) return;

        setLoading(true);
        setError(null);

        try {
            const currentUserId = userData?.uid;
            const isViewingOwnProfile = !userId || (currentUserId && userId === String(currentUserId));
            
            let fetchedData: ProfileData;
            if (isViewingOwnProfile) {
                if (!userData) {
                    toast.error('Debes iniciar sesión para ver tu perfil.');
                    navigate('/login');
                    return;
                }
                fetchedData = await fetchPrivateProfile();
            } else {
                fetchedData = await fetchPublicProfile(userId!);
            }
            
            setProfile(fetchedData);
            setTherapies(fetchedData.therapies || []);
            setIsOwnProfile(isViewingOwnProfile);

            const plantPromises = (fetchedData.therapies || []).map(t =>
                isViewingOwnProfile ? fetchPlant(t.id).catch(() => null) : fetchPublicPlant(t.id).catch(() => null)
            );
            const plantResults = await Promise.all(plantPromises);
            const plantMap = (fetchedData.therapies || []).reduce((acc, t, i) => {
                if (plantResults[i]) acc[t.id] = plantResults[i];
                return acc;
            }, {} as { [key: number]: Plant });
            setPlants(plantMap);

        } catch (err: any) {
            const msg = err.response?.data?.error || err.message || 'Error al cargar el perfil.';
            setError(msg);
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    }, [userId, userData, userLoading, navigate]);

    useEffect(() => {
        loadProfileData();
    }, [loadProfileData]);
    
    const handleCustomizePlant = async (terapiaId: number) => {
        if (!newPlantName.trim()) return;
        try {
            const updatedPlant = await customizePlant(terapiaId, newPlantName);
            setPlants(p => ({ ...p, [terapiaId]: updatedPlant }));
            toast.success('¡Planta renombrada!');
            setShowCustomizePlantModal(null);
            setNewPlantName('');
        } catch (e: any) {
            toast.error(e.response?.data?.error || 'Error al renombrar.');
        }
    };

    const handleTherapyCreated = (newTherapy: Therapy) => {
        setTherapies(prev => [newTherapy, ...prev]);
        setShowCreateTherapyModal(false);
        setVisibleInviteTherapyId(newTherapy.id); // Mostrar la invitación para la nueva terapia
    };
    
    const handleLeaveTherapy = async (terapiaId: number) => {
        if (!window.confirm('¿Seguro que quieres salir de esta terapia?')) return;
        try {
            await leaveTherapy(terapiaId);
            toast.success('Has salido de la terapia');
            // Actualiza la lista de terapias
            setTherapies(prev => prev.filter(t => t.id !== terapiaId));
        } catch (e: any) {
            toast.error('No se pudo salir de la terapia');
        }
    };

    const renderPlant = (therapy: Therapy) => {
        const plant = plants[therapy.id];
        if (!plant) return <div className="text-center text-sm text-gray-400 py-4">Cargando planta...</div>;
    
        const plantImageUrl = plantDesigns[plant.design] || '/SVG/planta_default.svg';
    
        return (
            <div className="text-center p-4 bg-gray-50 rounded-lg">
                <img src={plantImageUrl} alt={plant.design} className="h-24 mx-auto mb-2"/>
                <p className="font-semibold text-gray-800">{plant.name}</p>
                <p className="text-sm text-gray-500">Nivel: {plant.level} | Racha: {plant.current_streak} días</p>
                {isOwnProfile && (
                     <button onClick={() => { setNewPlantName(plant.name); setShowCustomizePlantModal(therapy.id); }} className="mt-2 text-xs text-indigo-600 hover:underline">
                        Renombrar
                    </button>
                )}
            </div>
        );
    };

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center"><div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div></div>;
    }

    if (error) {
        return <div className="min-h-screen flex items-center justify-center p-4"><div className="text-center p-8 bg-white rounded-lg shadow-lg"><p className="text-red-500">{error}</p></div></div>;
    }

    if (!profile) {
        return <div className="min-h-screen flex items-center justify-center"><p>No se encontró el perfil.</p></div>;
    }

    const avatarUrl = profile.profile_pic_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.nombre || 'U')}&background=e0f2fe&color=0284c7&size=128&bold=true&rounded=true`;
    
    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4">
            <div className="max-w-4xl mx-auto">
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-2xl shadow-lg p-8">
                    {/* Header del Perfil */}
                    <div className="flex flex-col md:flex-row items-center md:items-start gap-8 mb-8 pb-8 border-b">
                        <img src={avatarUrl} alt="Avatar" className="w-32 h-32 rounded-full ring-4 ring-indigo-100 object-cover"/>
                        <div className="flex-grow text-center md:text-left">
                            <h1 className="text-4xl font-bold text-gray-900">{profile.nombre}</h1>
                            <p className="mt-2 text-sm text-gray-500">Miembro desde {new Date(profile.fecha_registro).toLocaleDateString()}</p>
                        </div>
                    </div>

                    {/* Sección de Terapias */}
                    <section>
                        <div className="flex justify-between items-center mb-5">
                            <h2 className="text-2xl font-semibold text-gray-800">Terapias</h2>
                            {isOwnProfile && (
                                <button onClick={() => setShowCreateTherapyModal(true)} className="px-3 py-1.5 bg-indigo-600 text-white rounded-md flex items-center gap-1.5 hover:bg-indigo-700 text-sm">
                                    <Sparkles size={16} /> Crear
                                </button>
                            )}
                        </div>
                        <div className="space-y-6">
                            {therapies.length > 0 ? therapies.map(therapy => (
                                <div key={therapy.id} className="border-t pt-5 first:border-t-0">
                                    <div className="flex justify-between items-center mb-3">
                                        <h4 className="text-lg font-medium capitalize">Terapia {therapy.tipo}</h4>
                                        {isOwnProfile && therapy.tipo !== 'individual' && (
                                            <div className="flex gap-2">
                                                <button onClick={() => setVisibleInviteTherapyId(therapy.id === visibleInviteTherapyId ? null : therapy.id)}
                                                    className="px-2.5 py-1 bg-indigo-500 text-white rounded-md flex items-center gap-1 hover:bg-indigo-600 text-xs">
                                                    <LinkIcon size={14} /> Invitar
                                                </button>
                                                <button
                                                    onClick={() => handleLeaveTherapy(therapy.id)}
                                                    className="px-2.5 py-1 bg-red-500 text-white rounded-md flex items-center gap-1 hover:bg-red-600 text-xs"
                                                >
                                                    <X size={14} /> Salir
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                    {renderPlant(therapy)}
                                    <AnimatePresence>
                                        {visibleInviteTherapyId === therapy.id && (
                                            <InvitationDisplay therapy={therapy} onClose={() => setVisibleInviteTherapyId(null)} />
                                        )}
                                    </AnimatePresence>
                                     {therapy.tipo === 'individual' && <p className="mt-3 text-xs text-gray-500 italic flex items-center gap-1"><Lock size={12}/> Terapia individual.</p>}
                                </div>
                            )) : <p className="text-center text-gray-500 py-4">{isOwnProfile ? 'Aún no tienes terapias.' : 'Este usuario no tiene terapias.'}</p>}
                        </div>
                    </section>
                </motion.div>

                {/* Modales */}
                <AnimatePresence>
                    {showCustomizePlantModal !== null && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4" onClick={() => setShowCustomizePlantModal(null)}>
                            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white rounded-xl p-6 w-full max-w-sm shadow-xl" onClick={e => e.stopPropagation()}>
                                <h3 className="text-lg font-semibold mb-4">Renombrar Planta</h3>
                                <input type="text" value={newPlantName} onChange={e => setNewPlantName(e.target.value)} className="w-full p-3 border rounded-lg mb-4" placeholder="Nuevo nombre" autoFocus/>
                                <div className="flex gap-3">
                                    <button onClick={() => handleCustomizePlant(showCustomizePlantModal)} disabled={!newPlantName.trim()} className="flex-1 py-2 px-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50">Guardar</button>
                                    <button onClick={() => setShowCustomizePlantModal(null)} className="flex-1 py-2 px-4 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300">Cancelar</button>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                    {showCreateTherapyModal && (
                        <CreateTherapyModal onClose={() => setShowCreateTherapyModal(false)} onSuccess={handleTherapyCreated}/>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default PublicProfile;