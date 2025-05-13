import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users, Flower2, Sparkles, Link as LinkIcon, RefreshCw, Copy, Share2 as ShareIcon, X, // Iconos necesarios
    Smile, Frown, Meh, Heart, Zap, Bookmark, MessageSquare, User as UserIcon,
    ThumbsUp, Calendar, Briefcase, Award, Lock // Otros iconos usados
} from 'lucide-react';
// Asumiendo iconos para redes sociales (si no los tienes, puedes usar texto o SVGs)
// import { WhatsappIcon, TwitterIcon } from './YourSocialIcons'; // Ejemplo

import {
    fetchPublicProfile, fetchPrivateProfile, fetchPlant, fetchPublicPlant,
    carePlant, customizePlant, generateInvitation, sharePost, unsavePost,
    updateProfileSettings
} from '../services/api'; // Ajusta la ruta
import { useUser } from '../context/UserContext'; // Ajusta la ruta
import toast from 'react-hot-toast';

// --- Interfaces (sin cambios) ---
const plantDesigns: { [key: string]: string } = { 'Cactus': '/SVG/planta1.svg', 'Suculenta': '/SVG/planta2.svg', 'Helecho': '/SVG/planta3.svg', 'Rosa': '/SVG/planta4.svg', 'Lavanda': '/SVG/planta5.svg', 'Girasol': '/SVG/planta1.svg', 'Roble': '/SVG/arboles/arbol1.webp', 'Pino': '/SVG/arboles/arbol2.webp', 'Cerezo': '/SVG/arboles/arbol3.webp', };
interface UserPost { id: number; content_excerpt: string; created_at: string; likes: number; comments_count: number; group_name?: string; type?: 'created' | 'shared' | 'liked'; original_author?: string; author_name?: string; }
interface SavedPost { id: number; author_username: string; content_excerpt: string; created_at: string; group_name?: string; likes: number; }
interface Therapy { id: number; tipo: string; herramientas: any; miembros_count?: number; limite_miembros?: number; es_lider?: boolean; shared_moods?: any[]; miembros_nombres?: string[]; user_id?: number; }
interface Plant { id: number; name: string; level: number; design: string; type: string; current_streak: number; }
interface ProfileData { nombre: string; email?: string; fecha_registro: string; therapies: Therapy[]; saved_posts?: SavedPost[]; user_posts?: UserPost[]; is_own_profile?: boolean; public_likes?: boolean; gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say' | null; birthdate?: string | null; profile_pic_url?: string | null; }


// --- *** NUEVO COMPONENTE PARA MOSTRAR LA INVITACIÓN *** ---
interface InvitationDisplayProps {
    therapyId: number;
    therapyType: string;
    onClose: () => void;
}

const InvitationDisplay: React.FC<InvitationDisplayProps> = ({ therapyId, therapyType, onClose }) => {
    // Cambiar nombre del estado y función seteadora
    const [inviteToken, setInviteToken] = useState<string | null>(null);
    const [loadingInvite, setLoadingInvite] = useState(true);
    const [errorInvite, setErrorInvite] = useState<string | null>(null);

    useEffect(() => {
        const fetchInvite = async () => {
            setLoadingInvite(true);
            setErrorInvite(null);
            setInviteToken(null); // Reset token
            try {
                // Esperar 'token' en lugar de 'enlace'
                const { token } = await generateInvitation(therapyId); // <-- CAMBIO AQUÍ
                setInviteToken(token); // <-- CAMBIO AQUÍ
            } catch (e: any) {
                const msg = e.response?.data?.error || e.message || 'Error generando invitación';
                setErrorInvite(msg);
                toast.error(msg);
            } finally {
                setLoadingInvite(false);
            }
        };
        fetchInvite();
    }, [therapyId]);

    const handleCopy = () => {
        // Copiar el token
        if (inviteToken) { // <-- CAMBIO AQUÍ
            navigator.clipboard.writeText(inviteToken); // <-- CAMBIO AQUÍ
            toast.success('¡Código de invitación copiado!');
        }
    };

    const handleShare = async () => {
        // Compartir el token
        if (!inviteToken) return; // <-- CAMBIO AQUÍ
        const shareData = {
            title: `Invitación a Terapia ${therapyType}`,
            // Texto ajustado para compartir el CÓDIGO
            text: `¡Hola! Te invito a unirte a nuestra terapia ${therapyType}. Usa este código al registrarte o en tu perfil: ${inviteToken}`, // <-- CAMBIO AQUÍ
            // url: window.location.href // URL es opcional, podrías quitarla si no es útil
        };
        try {
            if (navigator.share) {
                await navigator.share(shareData);
                console.log('Contenido compartido exitosamente');
            } else {
                toast('Copiado. Pega el código para compartir.', { icon: '📋' });
                handleCopy();
            }
        } catch (err) {
            console.error('Error al compartir:', err);
            if ((err as Error).name !== 'AbortError') {
               toast.error('No se pudo compartir.');
            }
        }
    };



    return (
        <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="mt-4 p-4 sm:p-5 rounded-lg bg-gradient-to-br from-indigo-50 via-purple-50 to-indigo-100 border border-indigo-200 shadow-md relative overflow-hidden"
        >
            {/* Botón de cerrar */}
            <button
                onClick={onClose}
                className="absolute top-2 right-2 p-1 text-indigo-500 hover:text-indigo-700 hover:bg-indigo-100 rounded-full transition-colors"
                aria-label="Cerrar invitación"
            >
                <X size={18} />
            </button>

            <h5 className="text-sm font-semibold text-indigo-800 mb-3">Código de Invitación para Terapia {therapyType}</h5>

            {loadingInvite && (
                <div className="flex items-center justify-center py-4">
                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full"></motion.div>
                    <span className="ml-2 text-sm text-indigo-700">Generando código...</span>
                </div>
            )}

            {errorInvite && !loadingInvite && (
                 <p className="text-sm text-red-600 bg-red-100 p-2 rounded border border-red-200">{errorInvite}</p>
            )}

            {inviteToken && !loadingInvite && !errorInvite && (
                <div className="space-y-3">
                    <p className="text-xs text-indigo-700/90">
                        Comparte este código único con la persona que deseas invitar.
                        Deberá ingresarlo al registrarse o en la sección "Unirse a Terapia" de su perfil, seleccionando el tipo de terapia '{therapyType}'.
                    </p>
                    <div className="flex items-center gap-2 bg-white p-2 rounded-md border border-indigo-200 shadow-sm">
                        <input
                            type="text"
                            value={inviteLink}
                            readOnly
                            className="flex-grow p-1 border-none outline-none text-sm font-mono text-gray-700 bg-transparent selection:bg-indigo-100"
                            onFocus={(e) => e.target.select()}
                        />
                        <motion.button
                            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                            onClick={handleCopy}
                            className="p-1.5 text-indigo-600 hover:bg-indigo-100 rounded-md transition-colors"
                            title="Copiar código"
                        >
                            <Copy size={16} />
                        </motion.button>
                    </div>
                    <div className="flex items-center justify-start gap-2 pt-2">
                        <motion.button
                            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                            onClick={handleShare}
                            className="flex items-center gap-1.5 px-3 py-1 bg-indigo-500 text-white rounded-md text-xs font-medium hover:bg-indigo-600 transition-colors shadow-sm"
                            title="Compartir"
                        >
                            <ShareIcon size={14} /> Compartir
                        </motion.button>
                        {/* Puedes añadir botones específicos si quieres */}
                        {/* <a href={`whatsapp://send?text=${encodeURIComponent(shareData.text)}`} ...> <WhatsappIcon/> </a> */}
                        {/* <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareData.text)}`} ...> <TwitterIcon/> </a> */}
                    </div>
                </div>
            )}
        </motion.div>
    );
};


// --- Componente Principal (PublicProfile) ---
const PublicProfile: React.FC = () => {
    const { userId } = useParams<{ userId?: string }>();
    const navigate = useNavigate();
    const { userData, loading: userLoading } = useUser();
    const [profile, setProfile] = useState<ProfileData | null>(null);
    const [therapies, setTherapies] = useState<Therapy[]>([]);
    const [plants, setPlants] = useState<{ [key: number]: Plant }>({});
    const [savedPosts, setSavedPosts] = useState<SavedPost[]>([]);
    const [userPosts, setUserPosts] = useState<UserPost[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isOwnProfile, setIsOwnProfile] = useState(false);
    const [showCustomizePlant, setShowCustomizePlant] = useState<number | null>(null);
    const [newPlantName, setNewPlantName] = useState('');
    // --- *** NUEVO ESTADO PARA VISIBILIDAD DE INVITACIÓN *** ---
    const [visibleInviteTherapyId, setVisibleInviteTherapyId] = useState<number | null>(null);

    // --- useEffect para Cargar Datos (sin cambios) ---
    useEffect(() => {
        const loadProfileAndTherapies = async () => { if (userLoading) return; setLoading(true); setError(null); setProfile(null); setTherapies([]); setSavedPosts([]); setUserPosts([]); setPlants({}); setIsOwnProfile(false); setVisibleInviteTherapyId(null); /* Reset invite state */ try { const cUID = userData?.uid; const isAuth = !!localStorage.getItem('authToken'); let fetchedData: ProfileData | null = null; let isOwn = false; if (userId) { if (isAuth && cUID && userId === String(cUID)) { fetchedData = await fetchPrivateProfile(); isOwn = true; } else { fetchedData = await fetchPublicProfile(userId); isOwn = false; } } else { if (isAuth && cUID) { fetchedData = await fetchPrivateProfile(); isOwn = true; } else { toast.error('Debes iniciar sesión.'); navigate('/login'); setLoading(false); return; } } if (fetchedData) { setProfile(fetchedData); setIsOwnProfile(isOwn); const currTh = fetchedData.therapies || []; setTherapies(currTh); setSavedPosts(fetchedData.saved_posts || []); setUserPosts(fetchedData.user_posts || []); const pPromises = currTh.map(t => isOwn ? fetchPlant(t.id).catch(()=>null) : fetchPublicPlant(t.id).catch(()=>null)); const pData = await Promise.all(pPromises); const pMap = currTh.reduce((acc, t, i) => { if (pData[i]) acc[t.id] = pData[i]; return acc; }, {} as {[k: number]: Plant}); setPlants(pMap); } else { throw new Error("No se cargaron datos."); } } catch (err: any) { const msg = err.response?.data?.error || err.message || 'Error'; console.error(err); setError(msg); if (msg !== 'Debes iniciar sesión.') toast.error(`Error: ${msg}`); } finally { setLoading(false); } };
        loadProfileAndTherapies();
    }, [userId, userData, userLoading, navigate]);

    // --- Handlers (ELIMINADO handleCarePlant, MODIFICADO handleGenerateInvitation) ---
    // const handleCarePlant = ...; // ELIMINADO
    const handleCustomizePlant = async (terapiaId: number) => { if (!isOwnProfile || !newPlantName.trim()) { toast.error('Nombre vacío'); return; } try { const r = await customizePlant(terapiaId, newPlantName); setPlants(p => ({ ...p, [terapiaId]: { ...p[terapiaId], name: r.name } })); setShowCustomizePlant(null); setNewPlantName(''); toast.success('¡Renombrada!'); } catch (e: any) { toast.error(e.response?.data?.error || 'Error'); } };
    // handleGenerateInvitation ya no se usa directamente aquí, se maneja en InvitationDisplay
    const handleShareUserPost = async (postId: number) => { try { const { share_url } = await sharePost(postId); await navigator.clipboard.writeText(share_url); toast.success('Enlace copiado'); } catch (e: any) { toast.error(e.response?.data?.error || 'Error'); } };
    const handleUnsavePost = async (postId: number) => { if (!isOwnProfile) return; const old = [...savedPosts]; setSavedPosts(p => p.filter(post => post.id !== postId)); try { await unsavePost(postId); toast.success('Quitado'); } catch (e: any) { setSavedPosts(old); toast.error(e.response?.data?.error || 'Error'); } };

    // --- Funciones de Renderizado ---
    const moodIcons: { [key: string]: JSX.Element } = { feliz: <Smile className="w-4 h-4 text-yellow-500" />, /*...*/ };
    const renderParticipantCard = (nombre: string, moods: any[], participantUserId?: number | string) => { /* Sin cambios */ const lM=moods?.[0]; const mK=lM?.mood?.toLowerCase(); const mI=mK?moodIcons[mK]||<Meh className="w-4 h-4 text-gray-400"/>:null; const av=`https://ui-avatars.com/api/?name=${encodeURIComponent(nombre||'?')}&background=f3f4f6&color=4b5563&size=40&bold=true&rounded=true`; return (<motion.div key={`p-${participantUserId||nombre}-${Math.random()}`} initial={{opacity:0,y:5}} animate={{opacity:1,y:0}} className="bg-white rounded-lg p-3 flex items-center gap-3 shadow-sm hover:shadow-md transition-shadow border border-gray-100"><img src={av} alt={nombre} className="w-10 h-10 rounded-full shrink-0"/><div className="flex-grow overflow-hidden"><h5 className="font-medium text-sm text-gray-800 truncate">{nombre}{String(participantUserId) === String(userData?.uid) ? ' (Tú)' : ''}</h5>{isOwnProfile&&lM&&(<div className="flex items-center gap-1.5 mt-0.5">{mI}<span className="text-xs text-gray-500 capitalize truncate">{lM.mood} • {new Date(lM.date).toLocaleDateString('es-ES',{day:'2-digit',month:'2-digit'})}</span></div>)}{(!isOwnProfile||!lM)&&<div className="h-4 mt-0.5"></div>}</div>{participantUserId&&String(participantUserId)!==String(userData?.uid)&&(<motion.button whileHover={{scale:1.05}} whileTap={{scale:0.95}} onClick={()=>navigate(`/public-profile/${participantUserId}`)} className="ml-auto px-2.5 py-1 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 font-medium text-xs shrink-0"> Ver </motion.button>)}</motion.div>); };

    // --- *** RENDER PLANT MODIFICADO: SIN BOTÓN CUIDAR *** ---
    const renderPlant = (therapy: Therapy) => {
        const plant = plants[therapy.id];
        if (!plant) return <div className="h-10"></div>;
        const img = plantDesigns[plant.design] || '/SVG/planta1.svg';
        return (
            <motion.div
                whileHover={{ y: -2, transition: { duration: 0.15 } }}
                className="mt-4 bg-emerald-50/50 rounded-xl p-4 sm:p-5 border border-emerald-100"
            >
                <div className="flex items-center gap-4 mb-3">
                    <img src={img} alt={plant.design} className="w-12 h-12 sm:w-14 sm:h-14 object-contain shrink-0" />
                    <div className="flex-grow">
                        <h3 className="text-base font-semibold text-emerald-900">{plant.name || 'Mi Planta'}</h3>
                        <p className="text-sm text-emerald-700">Nivel {plant.level ?? '?'}</p>
                    </div>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs sm:text-sm mb-4">
                    <div className="flex items-center gap-1 text-gray-600"><Flower2 className="w-3.5 h-3.5 text-emerald-500" /> Diseño: <span className="font-medium text-gray-800">{plant.design || '-'}</span></div>
                    <div className="flex items-center gap-1 text-gray-600"><Briefcase className="w-3.5 h-3.5 text-emerald-500" /> Tipo: <span className="font-medium text-gray-800">{plant.type || '-'}</span></div>
                    {isOwnProfile && <div className="flex items-center gap-1 text-gray-600"><Award className="w-3.5 h-3.5 text-emerald-500" /> Racha: <span className="font-medium text-gray-800">{plant.current_streak ?? 0} días</span></div>}
                </div>
                {/* --- SECCIÓN DE BOTONES DE LA PLANTA --- */}
                {isOwnProfile && therapy.es_lider && plant && ( // Mostrar solo si es propio, líder y hay planta
                     <div className="flex gap-2 mt-2">
                        {/* Botón Renombrar: Solo si es líder */}
                        <motion.button
                            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                            onClick={() => { setShowCustomizePlant(therapy.id); setNewPlantName(plant.name || ''); }}
                            className="py-1.5 px-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-400 flex items-center gap-1.5 justify-center text-xs font-medium"
                        >
                            <RefreshCw className="w-3.5 h-3.5" /> Renombrar
                        </motion.button>
                        {/* Aquí podrías añadir otros botones si fuera necesario */}
                    </div>
                )}
            </motion.div>
        );
    };

    // renderPostCard (sin cambios)
    const renderPostCard = (post: UserPost | SavedPost, type: 'created' | 'shared' | 'liked' | 'saved') => { /*...*/ const isSaved=type==='saved'; const savedPost=isSaved?post as SavedPost:null; const userPost=!isSaved?post as UserPost:null; const postId=post.id; const content=post.content_excerpt; const createdAt=post.created_at; const likes='likes'in post?post.likes:0; const commentsCount=userPost?.comments_count??0; const groupName=post.group_name; const authorName=isSaved?savedPost?.author_username:(userPost?.type==='shared'?userPost.original_author:(userPost?.author_name??profile?.nombre)); let Icon=UserIcon; let iColor="gray-400"; let tColor="gray-500"; let prefix=""; let main=content; if(type==='shared'){Icon=Share2;iColor="indigo-500";tColor="indigo-600";prefix=`Compartido de ${userPost?.original_author||'?'}: `;main=`"${content}"`;}else if(type==='liked'){Icon=Heart;iColor="pink-500";tColor="pink-600";prefix=`Le gustó a ${userPost?.author_name||'?'}: `;main=`"${content}"`;}else if(isSaved){Icon=Bookmark;iColor="blue-500";tColor="blue-600";prefix=`Guardado de ${savedPost?.author_username||'?'}: `;main=content;}else{prefix=`${authorName||'?'}: `;main=content;} return (<motion.div key={`${type}-${postId}-${Math.random()}`} initial={{opacity:0}} animate={{opacity:1}} transition={{duration:0.3}} className="py-4 border-t border-gray-100 first:border-t-0"><div className="flex justify-between items-start gap-3"><div className="flex-grow min-w-0"><div className="flex items-start gap-1.5 mb-1 text-sm"><Icon className={`w-4 h-4 text-${iColor} shrink-0 mt-0.5`}/><p className="text-gray-800"><span className={`font-medium text-${tColor} mr-1`}>{prefix}</span><span className="text-gray-700">{main}</span></p></div><div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500 ml-5"><span className="flex items-center gap-1"><ThumbsUp className="w-3 h-3"/> {likes}</span>{!isSaved&&<span className="flex items-center gap-1"><MessageSquare className="w-3 h-3"/> {commentsCount}</span>}{groupName&&<span className="flex items-center gap-1 truncate"><Users className="w-3 h-3"/> {groupName}</span>}<span>{new Date(createdAt).toLocaleDateString('es-ES',{day:'numeric',month:'short'})}</span></div></div><div className="shrink-0"><button onClick={()=>handleShareUserPost(postId)} className="p-1 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors" title="Compartir"><ShareIcon className="w-4 h-4"/></button>{isOwnProfile&&isSaved&&<button onClick={()=>handleUnsavePost(postId)} className="p-1 ml-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors" title="Quitar"><Bookmark className="w-4 h-4"/></button>}</div></div></motion.div>); };

    // --- Renderizado del Contenido Principal ---
    const renderProfileContent = () => {
        if (!profile) return null;
        const genderLabels: { [key: string]: string } = { male: 'Masculino', female: 'Femenino', other: 'Otro', prefer_not_to_say: 'Prefiero no decirlo' };
        const avatarUrl = profile.profile_pic_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.nombre || 'U')}&background=e0f2fe&color=0284c7&size=128&bold=true&rounded=true`;
        const createdPosts = profile.user_posts?.filter(p => p.type === 'created' || !p.type) || [];
        const sharedPosts = profile.user_posts?.filter(p => p.type === 'shared') || [];
        const likedPosts = (isOwnProfile || profile.public_likes) ? (profile.user_posts?.filter(p => p.type === 'liked') || []) : [];
        const savedPostsList = profile.saved_posts || [];
        const hasActivity = createdPosts.length > 0 || sharedPosts.length > 0 || likedPosts.length > 0;
        const hasSaved = savedPostsList.length > 0;

        return (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-2xl shadow-lg overflow-hidden p-6 sm:p-8 md:p-10 lg:p-12">
                {/* Sección Superior: Info Perfil (sin cambios) */}
                <div className="flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-8 mb-8 pb-8 border-b border-gray-100"> <div className="shrink-0"><div className="w-24 h-24 md:w-32 md:h-32 rounded-full ring-4 ring-indigo-50 shadow-md overflow-hidden"><img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover"/></div></div> <div className="flex-grow text-center md:text-left"><h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900">{profile.nombre||'Usuario'}</h1><div className="mt-2 text-sm text-gray-500 space-y-1"><p>Miembro desde {profile.fecha_registro?new Date(profile.fecha_registro).toLocaleDateString('es-ES',{year:'numeric',month:'long',day:'numeric'}):'-'}</p>{profile.gender&&profile.gender!=='prefer_not_to_say'&&<p>Género: {genderLabels[profile.gender]||'-'}</p>}{profile.birthdate&&<p>Nacimiento: {new Date(profile.birthdate).toLocaleDateString('es-ES',{year:'numeric',month:'long',day:'numeric'})}</p>}</div></div> </div>

                {/* Secciones Principales */}
                <div className="space-y-10 md:space-y-12">
                    {/* --- Sección de Terapias --- */}
                    <section>
                        <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-5">Terapias Activas</h2>
                        <div className="space-y-6">
                            {therapies.length > 0 ? (
                                therapies.map(therapy => {
                                    const isGroupTherapy = therapy.tipo?.toLowerCase() === 'pareja' || therapy.tipo?.toLowerCase() === 'familiar';
                                    const showInviteButton = isOwnProfile && therapy.es_lider && isGroupTherapy;
                                    const showParticipantsList = isOwnProfile && therapy.miembros_nombres && therapy.miembros_nombres.length > 0 && isGroupTherapy;

                                    return (
                                        <motion.div key={therapy.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="border-t border-gray-100 pt-5 first:border-t-0 first:pt-0">
                                            {/* Encabezado */}
                                            <div className="flex flex-wrap justify-between items-center mb-3 gap-2">
                                                <h4 className="text-base sm:text-lg font-medium text-gray-700 capitalize">Terapia {therapy.tipo || 'Desconocida'}</h4>
                                                {/* --- BOTÓN INVITAR AHORA SOLO MUESTRA/OCULTA DETALLES --- */}
                                                {showInviteButton && visibleInviteTherapyId !== therapy.id && (
                                                    <motion.button
                                                        whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                                        // Al hacer clic, establece el ID de la terapia para mostrar los detalles
                                                        onClick={() => setVisibleInviteTherapyId(therapy.id)}
                                                        className="px-2.5 py-1 bg-indigo-500 text-white rounded-md flex items-center gap-1 hover:bg-indigo-600 text-xs transition-colors"
                                                    >
                                                        <LinkIcon className="w-3 h-3" /> Invitar
                                                    </motion.button>
                                                )}
                                            </div>

                                            {/* Planta */}
                                            {renderPlant(therapy)}

                                            {/* --- MUESTRA DETALLES DE INVITACIÓN SI ESTÁ VISIBLE --- */}
                                            <AnimatePresence>
                                                {visibleInviteTherapyId === therapy.id && (
                                                    <InvitationDisplay
                                                        therapyId={therapy.id}
                                                        therapyType={therapy.tipo || 'Desconocida'}
                                                        onClose={() => setVisibleInviteTherapyId(null)} // Pasa función para cerrar
                                                    />
                                                )}
                                            </AnimatePresence>

                                            {/* Lista de Participantes (si aplica) */}
                                            {showParticipantsList && (
                                                <div className="mt-4">
                                                    <h5 className="text-sm font-medium text-gray-600 mb-2">Integrantes:</h5>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                                        {therapy.miembros_nombres?.map(nombre => {
                                                            const memberInfo = therapy.shared_moods?.find(m => m.nombre === nombre);
                                                            const moodsForUser = therapy.shared_moods?.filter(m => m.user_id === memberInfo?.user_id) || [];
                                                            const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(nombre || '?')}&background=f3f4f6&color=4b5563&size=64&bold=true&rounded=true`;

                                                            return (
                                                                <motion.div
                                                                    key={`p-${memberInfo?.user_id || nombre}-${Math.random()}`}
                                                                    initial={{ opacity: 0, y: 5 }}
                                                                    animate={{ opacity: 1, y: 0 }}
                                                                    className="bg-white rounded-lg p-4 flex items-center gap-4 shadow-md hover:shadow-lg transition-shadow border border-gray-200"
                                                                >
                                                                    <img
                                                                        src={avatarUrl}
                                                                        alt={nombre}
                                                                        className="w-12 h-12 rounded-full object-cover shrink-0"
                                                                    />
                                                                    <div className="flex-grow overflow-hidden">
                                                                        <h5 className="font-medium text-sm text-gray-800 truncate">{nombre}{String(memberInfo?.user_id) === String(userData?.uid) ? ' (Tú)' : ''}</h5>
                                                                        {isOwnProfile && moodsForUser.length > 0 && (
                                                                            <div className="flex items-center gap-1.5 mt-1">
                                                                                {moodsForUser.map((mood, index) => (
                                                                                    <span
                                                                                        key={index}
                                                                                        className="text-xs text-gray-500 capitalize truncate bg-gray-100 px-2 py-1 rounded-full"
                                                                                    >
                                                                                        {mood.mood}
                                                                                    </span>
                                                                                ))}
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                    {memberInfo?.user_id && String(memberInfo.user_id) !== String(userData?.uid) && (
                                                                        <motion.button
                                                                            whileHover={{ scale: 1.05 }}
                                                                            whileTap={{ scale: 0.95 }}
                                                                            onClick={() => navigate(`/public-profile/${memberInfo.user_id}`)}
                                                                            className="ml-auto px-3 py-1 bg-indigo-500 text-white rounded-md hover:bg-indigo-600 font-medium text-xs shrink-0"
                                                                        >
                                                                            Ver
                                                                        </motion.button>
                                                                    )}
                                                                </motion.div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            )}
                                            {/* Mensaje Individual */}
                                            {isOwnProfile && therapy.tipo?.toLowerCase() === 'individual' && (<div className="mt-3 text-xs text-gray-500 italic flex items-center gap-1"><Lock size={12}/> Terapia individual.</div>)}
                                        </motion.div>
                                    );
                                })
                            ) : ( <p className="text-center text-gray-500 py-4 text-sm">{isOwnProfile ? 'No participas en ninguna terapia.' : 'Este usuario no participa.'}</p> )}
                        </div>
                    </section>

                    {/* Sección Posts (sin cambios) */}
                    <section> {isOwnProfile ? (<> <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-5">Guardados</h2> {hasSaved ? (<div className="flow-root">{savedPostsList.map(post => renderPostCard(post, 'saved'))}</div>) : (<p className="text-center text-gray-500 py-4 text-sm">No tienes guardados.</p>)} </>) : (<> <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-5">Actividad Reciente</h2> {hasActivity ? (<div className="flow-root space-y-0">{createdPosts.map(p=>renderPostCard(p,'created'))}{sharedPosts.map(p=>renderPostCard(p,'shared'))}{likedPosts.map(p=>renderPostCard(p,'liked'))}</div>) : (<p className="text-center text-gray-500 py-4 text-sm">Sin actividad pública.</p>)} </>)} </section>
                </div>
            </motion.div>
        );
    };

    // --- Renderizado Principal (Wrapper y Modal - Sin cambios) ---
    if (loading) { return ( <div className="min-h-screen flex items-center justify-center bg-gray-100"><motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full"></motion.div></div> ); }
    if (error) { return ( <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4"><div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 max-w-md w-full text-center"><motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-red-500 mx-auto mb-4 w-12 h-12"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg></motion.div><h2 className="text-xl font-bold text-gray-800 mb-2">Oops!</h2><p className="text-gray-600 mb-6 text-sm">{error}</p><button onClick={() => navigate('/')} className="px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium flex items-center gap-2 mx-auto">Ir al Inicio</button></div></div> ); }
    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-gray-50 to-emerald-50 py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl lg:max-w-5xl mx-auto">
                {renderProfileContent()}
                <AnimatePresence> {showCustomizePlant && (<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4" onClick={() => setShowCustomizePlant(null)}> <motion.div initial={{ scale: 0.9, y: -20, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.9, y: 20, opacity: 0 }} transition={{ type: "spring", stiffness: 300, damping: 25 }} className="bg-white rounded-xl p-6 w-full max-w-sm shadow-xl" onClick={e => e.stopPropagation()}> <h3 className="text-lg font-semibold text-gray-900 mb-4">Renombrar Planta</h3> <input type="text" value={newPlantName} onChange={e => setNewPlantName(e.target.value)} className="w-full p-3 border border-gray-300 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-indigo-500 text-sm" placeholder="Nuevo nombre" maxLength={30} autoFocus /> <div className="flex gap-3"> <button onClick={() => handleCustomizePlant(showCustomizePlant)} disabled={!newPlantName.trim()} className="flex-1 py-2 px-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"> Guardar </button> <button onClick={() => setShowCustomizePlant(null)} className="flex-1 py-2 px-4 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-1 transition-colors text-sm font-medium"> Cancelar </button> </div> </motion.div> </motion.div>)} </AnimatePresence>
            </div>
        </div>
    );
};

export default PublicProfile;